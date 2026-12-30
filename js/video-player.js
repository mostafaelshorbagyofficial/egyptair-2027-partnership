/**
 * Reusable Bilingual HTML5 Cinema Video Player
 * Preserves playback seamlessly across language switches.
 */

class CinemaVideoPlayer {
  static instances = [];

  constructor(containerEl, mediaConfig, strings, title, badge) {
    this.container = containerEl;
    this.media = mediaConfig;
    this.strings = strings;
    this.title = title;
    this.badge = badge;
    this.render();
    this.bindEvents();
    CinemaVideoPlayer.instances.push(this);
  }

  formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  render() {
    const s = this.strings;
    this.container.innerHTML = `
      <div class="cinema-player-shell" tabindex="0" role="region" aria-label="${this.title}">
        <div class="cinema-player-stage">
          <video preload="metadata" playsinline webkit-playsinline poster="${this.media.poster || ''}" aria-label="${this.title}">
            <source src="${this.media.src}" type="video/mp4">
          </video>

          <button type="button" class="player-big-play" aria-label="${s.play}">
            <span class="player-play-circle"><i class="fa-solid fa-play"></i></span>
            <span class="player-big-label js-big-label">${this.title}</span>
          </button>

          <div class="player-error-fallback" hidden>
            <i class="fa-solid fa-film" style="font-size:2rem;color:#C8A355;margin-bottom:12px;"></i>
            <strong class="js-missing-title" style="margin-bottom:6px;">${s.missingTitle}</strong>
            <span class="js-missing-sub" style="font-size:0.8rem;opacity:0.75;">${s.missingSub} ${this.media.src}</span>
          </div>
        </div>

        <div class="player-controls-bar">
          <div class="player-seek-row">
            <span class="player-time js-current">00:00</span>
            <input type="range" class="player-seek js-seek" min="0" max="100" step="0.1" value="0" aria-label="${s.seek}">
            <span class="player-time js-duration">00:00</span>
          </div>

          <div class="player-actions-row">
            <div class="player-btn-group">
              <button type="button" class="player-ctrl-btn js-play-btn" aria-label="${s.play}">
                <i class="fa-solid fa-play"></i>
              </button>
              <button type="button" class="player-ctrl-btn js-mute-btn" aria-label="${s.mute}">
                <i class="fa-solid fa-volume-high"></i>
              </button>
              <input type="range" class="player-volume-slider js-volume" min="0" max="1" step="0.05" value="1" aria-label="${s.volume}">
              <button type="button" class="player-ctrl-btn js-fs-btn" aria-label="${s.fullscreen}">
                <i class="fa-solid fa-expand"></i>
              </button>
            </div>

            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span class="player-meta-title js-meta-title">${this.title}</span>
              <span class="player-meta-badge js-meta-badge">${this.badge}</span>
            </div>
          </div>
        </div>
      </div>
    `;

    this.shell = this.container.querySelector('.cinema-player-shell');
    this.video = this.container.querySelector('video');
    this.bigPlay = this.container.querySelector('.player-big-play');
    this.playBtn = this.container.querySelector('.js-play-btn');
    this.muteBtn = this.container.querySelector('.js-mute-btn');
    this.volumeSlider = this.container.querySelector('.js-volume');
    this.seekSlider = this.container.querySelector('.js-seek');
    this.currentEl = this.container.querySelector('.js-current');
    this.durationEl = this.container.querySelector('.js-duration');
    this.fsBtn = this.container.querySelector('.js-fs-btn');
    this.errorFallback = this.container.querySelector('.player-error-fallback');
  }

  setLocale(strings, title, badge) {
    this.strings = strings;
    this.title = title;
    this.badge = badge;
    this.shell.setAttribute('aria-label', title);
    this.video.setAttribute('aria-label', title);
    this.bigPlay.setAttribute('aria-label', strings.play);
    this.container.querySelector('.js-big-label').textContent = title;
    this.container.querySelector('.js-meta-title').textContent = title;
    this.container.querySelector('.js-meta-badge').textContent = badge;
    this.container.querySelector('.js-missing-title').textContent = strings.missingTitle;
    this.container.querySelector('.js-missing-sub').textContent = `${strings.missingSub} ${this.media.src}`;
    this.seekSlider.setAttribute('aria-label', strings.seek);
    this.volumeSlider.setAttribute('aria-label', strings.volume);
    this.fsBtn.setAttribute('aria-label', strings.fullscreen);
    const playing = !this.video.paused && !this.video.ended;
    this.playBtn.setAttribute('aria-label', playing ? strings.pause : strings.play);
    const muted = this.video.muted || this.video.volume === 0;
    this.muteBtn.setAttribute('aria-label', muted ? strings.unmute : strings.mute);
  }

  togglePlay() {
    if (this.video.paused || this.video.ended) {
      CinemaVideoPlayer.instances.forEach((inst) => {
        if (inst !== this && !inst.video.paused) inst.video.pause();
      });
      this.video.play().catch(() => {});
    } else {
      this.video.pause();
    }
  }

  bindEvents() {
    const updatePlayUI = () => {
      const playing = !this.video.paused && !this.video.ended;
      this.bigPlay.classList.toggle('hidden', playing);
      this.playBtn.innerHTML = playing ? '<i class="fa-solid fa-pause"></i>' : '<i class="fa-solid fa-play"></i>';
      this.playBtn.setAttribute('aria-label', playing ? this.strings.pause : this.strings.play);
    };

    const updateMuteUI = () => {
      const muted = this.video.muted || this.video.volume === 0;
      this.muteBtn.innerHTML = muted ? '<i class="fa-solid fa-volume-xmark"></i>' : '<i class="fa-solid fa-volume-high"></i>';
      this.muteBtn.setAttribute('aria-label', muted ? this.strings.unmute : this.strings.mute);
    };

    this.bigPlay.addEventListener('click', () => this.togglePlay());
    this.playBtn.addEventListener('click', () => this.togglePlay());
    this.video.addEventListener('click', () => this.togglePlay());

    this.video.addEventListener('play', updatePlayUI);
    this.video.addEventListener('pause', updatePlayUI);
    this.video.addEventListener('ended', updatePlayUI);

    this.video.addEventListener('loadedmetadata', () => {
      this.durationEl.textContent = this.formatTime(this.video.duration);
      this.errorFallback.hidden = true;
    });

    this.video.addEventListener('error', () => {
      this.errorFallback.hidden = false;
    });

    this.video.addEventListener('timeupdate', () => {
      if (!this.video.duration) return;
      this.seekSlider.value = (this.video.currentTime / this.video.duration) * 100;
      this.currentEl.textContent = this.formatTime(this.video.currentTime);
    });

    this.seekSlider.addEventListener('input', () => {
      if (!this.video.duration) return;
      this.video.currentTime = (parseFloat(this.seekSlider.value) / 100) * this.video.duration;
    });

    this.muteBtn.addEventListener('click', () => {
      this.video.muted = !this.video.muted;
      if (!this.video.muted && this.video.volume === 0) {
        this.video.volume = 0.8;
        this.volumeSlider.value = 0.8;
      }
      updateMuteUI();
    });

    this.volumeSlider.addEventListener('input', () => {
      const v = parseFloat(this.volumeSlider.value);
      this.video.volume = v;
      this.video.muted = v === 0;
      updateMuteUI();
    });

    this.fsBtn.addEventListener('click', () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else if (this.shell.requestFullscreen) {
        this.shell.requestFullscreen().catch(() => {});
      } else if (this.video.webkitEnterFullscreen) {
        this.video.webkitEnterFullscreen();
      }
    });
  }
}

window.CinemaVideoPlayer = CinemaVideoPlayer;
