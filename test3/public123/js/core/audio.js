// [화면] 효과음 재생 (Web Audio)
// 브라우저는 사용자가 클릭·키 입력을 하기 전엔 소리를 막아서, enable()에서 소리를 시작함
// 모든 효과음은 여기서 만든 동굴 울림(리버브)을 함께 거침

// 불러올 소리 파일 이름 (public123/assets/sfx/<이름>.wav)
const NAMES = ['whoosh', 'clink', 'break', 'pebbles', 'ting', 'regrow', 'ambient'];
// 소리별 상대 음량 (파일은 모두 최대 음량으로 맞춰져 있음)
const VOLUME = { whoosh: 0.35, clink: 0.7, break: 0.95, pebbles: 0.45, ting: 0.35, regrow: 0.45, ambient: 0.22 };

// 효과음 관리자: 소리 켜기/끄기, 파일 불러오기, 재생
export class Sfx {
  // base: 소리 파일 폴더 주소
  constructor(base) {
    this.base = base;
    this.ctx = null;
    this.buffers = {};
    this.enabled = false;
    this.ambient = null;
    this._ready = null; // 초기화 작업 하나를 공유: enable()이 겹쳐 불려도 같은 로딩을 기다림
  }

  // 소리 켜기: 처음이면 파일을 불러오고, 음량을 서서히 올리고, 배경음 시작
  async enable() {
    this._ready ??= this._init().catch((err) => { this._ready = null; throw err; }); // 불러오기에 실패하면 비워서 다음에 다시 시도할 수 있게
    await this._ready;
    await this.ctx.resume();
    this.enabled = true;
    this.master.gain.setTargetAtTime(0.9, this.ctx.currentTime, 0.05);
    if (!this.ambient) this._startAmbient();
  }

  // 소리 끄기: 전체 음량만 서서히 0으로
  disable() {
    this.enabled = false;
    if (this.ctx) this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
  }

  // 켜기/끄기 전환: 앞의 전환이 끝난 뒤에 다음 전환을 함 (켜진 상태를 돌려줌)
  toggle() {
    // .catch: 앞의 전환이 실패해도 다음 전환은 막히지 않게
    this._toggling = (this._toggling ?? Promise.resolve()).catch(() => {}).then(async () => {
      if (this.enabled) this.disable(); else await this.enable();
      return this.enabled;
    });
    return this._toggling;
  }

  // 탭이 숨겨지면 소리도 멈추고, 다시 보이면 이어서 재생
  suspend(v) { if (this.ctx && this.enabled) v ? this.ctx.suspend() : this.ctx.resume(); }

  // 초기화: 오디오 장치(AudioContext), 전체 음량, 동굴 울림을 만들고 소리 파일을 모두 불러옴
  async _init() {
    const ctx = new AudioContext();
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);
    // 동굴 울림: 점점 작아지는 스테레오 노이즈 + 초반 반사음 몇 개
    const len = Math.floor(ctx.sampleRate * 1.6);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.38)) * 0.5;
      for (const ms of [23, 41, 67, 101]) d[Math.floor((ms + c * 7) * ctx.sampleRate / 1000)] += 0.6;
    }
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = ir;
    this.wet = ctx.createGain();
    this.wet.gain.value = 0.32;
    this.reverb.connect(this.wet).connect(this.master);
    // 소리 파일을 모두 내려받아 재생할 수 있는 형태로 변환
    try {
      await Promise.all(NAMES.map(async (n) => {
        const res = await fetch(`${this.base}${n}.wav`);
        if (!res.ok) throw new Error(`${n}.wav: HTTP ${res.status}`);
        this.buffers[n] = await ctx.decodeAudioData(await res.arrayBuffer());
      }));
    } catch (err) {
      ctx.close(); // 실패하면 오디오 장치를 닫음 (enable()에서 다시 시도 가능)
      throw err;
    }
    this.ctx = ctx; // 전부 불러온 뒤에야 사용 가능하게 공개
  }

  // 동굴 배경음을 끝없이 반복 재생
  _startAmbient() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffers.ambient;
    src.loop = true;
    const g = this.ctx.createGain();
    g.gain.value = VOLUME.ambient;
    src.connect(g).connect(this.master);
    src.start();
    this.ambient = src;
  }

  // 효과음 한 번 재생: 이름, { vol 음량 배수, rate 재생 속도(±4% 무작위), pan 좌우 -1~1, delay 지연 ms }
  play(name, { vol = 1, rate = 1, pan = 0, delay = 0 } = {}) {
    if (!this.enabled || !this.buffers[name]) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.buffers[name];
    src.playbackRate.value = rate * (0.96 + Math.random() * 0.08); // 조금씩 다르게 해서 반복돼도 복사한 소리처럼 안 들리게
    const g = ctx.createGain();
    g.gain.value = (VOLUME[name] ?? 0.5) * vol;
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    src.connect(g).connect(p);
    // 원래 소리와 동굴 울림 양쪽으로 보냄
    p.connect(this.master);
    p.connect(this.reverb);
    src.start(ctx.currentTime + delay / 1000);
  }
}
