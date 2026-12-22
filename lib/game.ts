import * as Phaser from "phaser";

// Skarpe piksler også på telefoner: spillet tegnes i skjermens egen oppløsning og vises i vanlig størrelse.
let k = 1;
let screenWidth = 0;
let screenHeight = 0;

class GameScene extends Phaser.Scene {
  puppy!: Phaser.GameObjects.Sprite;
  musicOn = true;
  sfxOn = true;
  resettingPuppy = false;

  preload() {
    this.load.image("puppy", "/puppy2.webp");
    this.load.image("onButton", "/on.webp");
    this.load.image("offButton", "/off.webp");
    this.load.audio("jump", "/jump.m4a");
    this.load.audio("music", "/music.m4a");
    this.load.image("background", "/background.webp");
  }

  update() {
    // Helt oppe: ned igjen med en piruett.
    if (this.puppy.y <= 0 || this.resettingPuppy) {
      this.resettingPuppy = true;
      this.puppy.y = screenHeight;
      this.tweens.add({ targets: this.puppy, angle: 360, duration: 1000, ease: "Power2" });
    }
    if (this.puppy.y >= screenHeight && this.resettingPuppy) {
      this.resettingPuppy = false;
    }
  }

  create() {
    const bakgrunn = this.add.image(screenWidth / 2, screenHeight, "background").setOrigin(0.5, 1);
    bakgrunn.setScale(Math.max(screenWidth / bakgrunn.width, screenHeight / bakgrunn.height));

    if (this.musicOn) this.sound.play("music", { loop: true });

    this.puppy = this.add.sprite(screenWidth / 2, screenHeight, "puppy").setOrigin(0.5, 1);
    this.puppy.setScale((92 * k) / this.puppy.width);

    this.bryter(16, "Effekter", (paa) => {
      this.sfxOn = paa;
    });
    this.bryter(124, "Sang", (paa) => {
      this.musicOn = paa;
      if (paa) this.sound.play("music", { loop: true });
      else this.sound.stopByKey("music");
    });

    this.tweens.add({ targets: this.puppy, rotation: 0.1, ease: "Sine.easeInOut", duration: 500, yoyo: true, repeat: -1 });

    this.input.keyboard?.on("keydown-SPACE", (e: KeyboardEvent) => {
      e.preventDefault();
      this.jump();
    });
    this.input.on(Phaser.Input.Events.POINTER_DOWN, () => this.jump());
  }

  bryter(x: number, tekst: string, ved: (paa: boolean) => void) {
    let paa = true;
    this.add
      .text(x * k, 12 * k, tekst, { fontFamily: '"Titan One", sans-serif', fontSize: `${19 * k}px`, color: "#ffffff", stroke: "#2b1212", strokeThickness: 5 * k });
    const knapp = this.add.sprite(x * k, 40 * k, "onButton").setOrigin(0, 0).setInteractive({ useHandCursor: true });
    knapp.setScale((84 * k) / knapp.width);
    knapp.on("pointerdown", (_p: unknown, _x: number, _y: number, hendelse: Phaser.Types.Input.EventData) => {
      hendelse.stopPropagation();
      paa = !paa;
      knapp.setTexture(paa ? "onButton" : "offButton");
      ved(paa);
    });
  }

  jump() {
    if (this.resettingPuppy) return;
    this.tweens.add({ targets: this.puppy, y: this.puppy.y - 100 * k, duration: 200, ease: "Power1", yoyo: true });
    if (this.sfxOn) this.sound.play("jump");
  }
}

let game: Phaser.Game | undefined;

export const startGame = async (parent: HTMLElement) => {
  k = Math.min(window.devicePixelRatio || 1, 2);
  screenWidth = Math.round(parent.clientWidth * k);
  screenHeight = Math.round(parent.clientHeight * k);
  await document.fonts.load('19px "Titan One"').catch(() => []);
  if (!parent.isConnected) return;
  game = new Phaser.Game({
    type: Phaser.AUTO,
    width: screenWidth,
    height: screenHeight,
    backgroundColor: "#8fd0ee",
    parent,
    scale: { mode: Phaser.Scale.NONE, zoom: 1 / k },
    scene: GameScene,
  });
};

export const destroyGame = () => {
  game?.destroy(true);
  game = undefined;
};
