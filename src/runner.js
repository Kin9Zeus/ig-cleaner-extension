/*
 * IG Cleaner — ejecutor de "dejar de seguir".
 * Estrictamente de una en una, con esperas aleatorias, pausas largas,
 * límite por sesión y parada inmediata ante cualquier señal de bloqueo.
 * La cola se guarda tras cada paso: si recargas la página, puedes reanudar.
 */
(function () {
  'use strict';
  const IGC = window.__IGC__;
  const { sleep, between } = IGC.util;

  class Runner {
    /**
     * @param {string} uid
     * @param {Array} items  cuentas a dejar de seguir
     * @param {object} preset  {delay, pauseEvery, pauseMs, cap}
     * @param {string} presetKey
     * @param {object} cb  {onSuccess, onFail, onLog, onUpdate, onDone}
     */
    constructor(uid, items, preset, presetKey, cb) {
      this.uid = uid;
      this.items = items.slice();
      this.preset = preset;
      this.presetKey = presetKey;
      this.cb = cb;
      this.ctl = { stopped: false, paused: false };
      this.total = items.length;
      this.done = 0;
      this.failed = 0;
      this.consecutiveFails = 0;
      this.kind = 'unfollow'; // unfollow | follow (volver a seguir)
      this.state = 'idle'; // idle | running | finished
      this.current = null;
      this.waitUntil = null;
      this.longPause = false;
      this.reason = null;
      this.startedAt = null;
    }

    emit() {
      if (this.cb.onUpdate) this.cb.onUpdate(this);
    }

    saveQueue() {
      if (this.items.length) {
        IGC.store.set(this.uid, 'queue', {
          items: this.items,
          presetKey: this.presetKey,
          savedAt: Date.now(),
        });
      } else {
        IGC.store.del(this.uid, 'queue');
      }
    }

    pause() {
      if (this.state !== 'running') return;
      this.ctl.paused = true;
      this.pausedAt = Date.now();
      this.emit();
    }

    resume() {
      if (!this.ctl.paused) return;
      // el reloj de cuenta atrás no avanza mientras está pausado
      if (this.waitUntil && this.pausedAt) this.waitUntil += Date.now() - this.pausedAt;
      this.ctl.paused = false;
      this.pausedAt = null;
      this.emit();
    }

    stop() {
      if (this.state !== 'running') return;
      this.ctl.stopped = true;
      this.ctl.paused = false;
      if (!this.reason) this.reason = 'Detenido por ti.';
      this.emit();
    }

    async waitWhilePaused() {
      while (this.ctl.paused && !this.ctl.stopped) {
        await new Promise((r) => setTimeout(r, 250));
      }
    }

    /** Una cuenta: hace la acción y la verifica. Lanza IGError si algo no cuadra. */
    async doOne(it) {
      const res = await IGC.api.unfollow(it.pk);
      IGC.guard.record(this.uid); // cuenta para el límite diario (la petición ya se envió)
      // Comprobación obligatoria: Instagram puede responder "OK" sin haber hecho nada.
      const still = await IGC.api.verify(it.pk, it.username);
      if (still === true) {
        throw new IGC.IGError(
          'not_applied',
          `Instagram respondió “OK”, pero sigues siguiendo a @${it.username}: el cambio NO se aplicó. Se detuvo para no dar falsos éxitos. Ve a Ajustes → Reparar → Copiar diagnóstico.`,
          true
        );
      }
      if (still === null && !(res && res.confirmed) && this.done === 0) {
        throw new IGC.IGError(
          'unverifiable',
          `No pude comprobar si dejaste de seguir a @${it.username}, así que no puedo garantizar que funcione. Se detuvo. Revisa tu perfil a mano y usa Ajustes → Reparar → Copiar diagnóstico.`,
          true
        );
      }
    }

    async run() {
      this.state = 'running';
      this.startedAt = Date.now();
      this.saveQueue();
      this.emit();
      const { cap } = this.preset;
      const dailyCap = this.preset.dailyCap || IGC.config.dailyCap;

      while (this.items.length && !this.ctl.stopped) {
        if (this.done >= cap) {
          this.reason = `Llegaste al límite de esta sesión (${cap}). Las que faltan quedan guardadas: reanuda mañana o en unas horas.`;
          break;
        }
        // Protecciones que sobreviven a recargas: enfriamiento tras un aviso y límite diario.
        const cd = IGC.guard.cooldown(this.uid);
        if (cd) {
          this.reason = IGC.guard.cooldownMessage(cd);
          break;
        }
        if (IGC.guard.remaining(this.uid, dailyCap) <= 0) {
          this.reason = IGC.guard.dailyMessage(this.uid, dailyCap);
          break;
        }
        await this.waitWhilePaused();
        if (this.ctl.stopped) break;

        const it = this.items[0];
        this.current = it;
        this.emit();

        try {
          await this.doOne(it);
          this.items.shift();
          this.done++;
          this.consecutiveFails = 0;
          this.saveQueue();
          this.cb.onSuccess(it);
        } catch (e) {
          if (e && e.fatal) {
            // No sacamos la cuenta de la cola: no se dejó de seguir.
            this.reason = e.message;
            if (e.code === 'rate_limit' || e.code === 'blocked') {
              // Enfriamiento obligatorio: no se podrá reanudar hasta que pase.
              const c = IGC.guard.setCooldown(this.uid, e.code);
              if (c) this.reason += ` Para proteger tu cuenta no se podrá reanudar hasta ${IGC.guard.fmtWhen(c.until)}.`;
            }
            this.cb.onLog('error', `@${it.username}: ${e.message}`);
            break;
          }
          this.items.shift();
          this.failed++;
          this.consecutiveFails++;
          this.saveQueue();
          this.cb.onFail(it, e);
          if (this.consecutiveFails >= 3) {
            this.reason = '3 errores seguidos: se detuvo por seguridad. Revisa tu cuenta antes de seguir.';
            break;
          }
        }
        this.current = null;
        if (!this.items.length || this.ctl.stopped) break;
        if (this.done >= cap) continue; // el bucle termina con el mensaje del límite

        const long = this.done > 0 && this.done % this.preset.pauseEvery === 0;
        const ms = between(long ? this.preset.pauseMs : this.preset.delay);
        this.longPause = long;
        this.waitUntil = Date.now() + ms * IGC.config.timeScale;
        this.emit();
        await sleep(ms, this.ctl);
        this.waitUntil = null;
        this.longPause = false;
      }

      this.state = 'finished';
      this.current = null;
      this.waitUntil = null;
      this.saveQueue();
      if (!this.reason && !this.items.length) this.reason = null;
      this.emit();
      if (this.cb.onDone) this.cb.onDone(this);
    }
  }

  /**
   * "Volver a seguir" (deshacer desde el Historial). Misma maquinaria y mismas
   * protecciones que Runner, pero con la acción contraria y SIN tocar la cola
   * guardada de "dejar de seguir".
   */
  class FollowRunner extends Runner {
    constructor(...args) {
      super(...args);
      this.kind = 'follow';
    }

    saveQueue() {}

    async doOne(it) {
      const res = await IGC.api.follow(it.pk);
      IGC.guard.record(this.uid);
      const st = await IGC.api.verifyFollow(it.pk, it.username);
      if (st === 'no') {
        throw new IGC.IGError(
          'not_applied',
          `Instagram respondió “OK”, pero NO sigues a @${it.username}: el cambio no se aplicó. Se detuvo. Ve a Ajustes → Reparar.`,
          true
        );
      }
      if (st === null && !(res && res.confirmed) && this.done === 0) {
        throw new IGC.IGError(
          'unverifiable',
          `No pude comprobar si volviste a seguir a @${it.username}, así que no puedo garantizar que funcione. Se detuvo. Revisa tu perfil a mano y usa Ajustes → Reparar → Copiar diagnóstico.`,
          true
        );
      }
    }
  }

  IGC.Runner = Runner;
  IGC.FollowRunner = FollowRunner;
})();
