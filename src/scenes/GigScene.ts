import Phaser from 'phaser';

export class GigScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private crowd!: Phaser.GameObjects.Graphics;
  private beerBottles!: Phaser.Physics.Arcade.Group;
  private panties!: Phaser.Physics.Arcade.Group;
  private score: number = 0;
  private scoreText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'GigScene' });
  }

  preload() {
    this.load.image('player', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
    this.load.image('beer', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
    this.load.image('panties', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
  }

  create() {
    const background = this.add.graphics();
    background.fillStyle(0x1a1a1a);
    background.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);

    this.crowd = this.add.graphics();
    this.crowd.fillStyle(0x444444);
    for (let i = 0; i < 50; i++) {
      const x = Math.random() * this.cameras.main.width;
      const y = Math.random() * (this.cameras.main.height / 2);
      this.crowd.fillCircle(x, y, 2);
    }

    this.player = this.physics.add.sprite(this.cameras.main.width / 2, this.cameras.main.height - 150, 'player');
    this.player.setTint(0x00ff00);
    this.player.setScale(30, 50);
    this.player.setCollideWorldBounds(true);

    this.beerBottles = this.physics.add.group();
    this.panties = this.physics.add.group();

    this.scoreText = this.add.text(10, 10, 'Score: 0', { fontSize: '20px', color: '#ffffff' });

    this.physics.add.overlap(this.player, this.beerBottles, (player, bottle) => this.hitBeerBottle(player as Phaser.Physics.Arcade.Sprite, bottle as Phaser.Physics.Arcade.Sprite), undefined, this);
    this.physics.add.overlap(this.player, this.panties, (player, panties) => this.collectPanties(player as Phaser.Physics.Arcade.Sprite, panties as Phaser.Physics.Arcade.Sprite), undefined, this);

    this.cursors = this.input.keyboard!.createCursorKeys();

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.x < this.cameras.main.width / 2) {
        this.player.setVelocityX(-200);
      } else {
        this.player.setVelocityX(200);
      }
    });

    this.input.on('pointerup', () => {
      this.player.setVelocityX(0);
    });

    this.time.addEvent({ delay: 1200, callback: this.spawnBeerBottle, callbackScope: this, loop: true });
    this.time.addEvent({ delay: 2000, callback: this.spawnPanties, callbackScope: this, loop: true });

    this.time.addEvent({ delay: 15000, callback: () => this.scene.start('MainMenuScene'), callbackScope: this });
  }

  spawnBeerBottle() {
    const bottle = this.beerBottles.create(Math.random() * this.cameras.main.width, -50, 'beer');
    bottle.setTint(0x8B4513);
    bottle.setScale(15, 25);
    bottle.setVelocityY(250);
    bottle.body!.allowGravity = false;
  }

  spawnPanties() {
    const panties = this.panties.create(Math.random() * this.cameras.main.width, -50, 'panties');
    panties.setTint(0xff69b4);
    panties.setScale(20, 15);
    panties.setVelocityY(180);
    panties.body!.allowGravity = false;
  }

  hitBeerBottle(player: Phaser.Physics.Arcade.Sprite, bottle: Phaser.Physics.Arcade.Sprite) {
    bottle.destroy();
    this.score -= 15;
    this.scoreText.setText(`Score: ${this.score}`);
    this.player.setTint(0xff0000);
    this.time.addEvent({ delay: 200, callback: () => this.player.setTint(0x00ff00), callbackScope: this });
  }

  collectPanties(player: Phaser.Physics.Arcade.Sprite, panties: Phaser.Physics.Arcade.Sprite) {
    panties.destroy();
    this.score += 25;
    this.scoreText.setText(`Score: ${this.score}`);
  }

  update() {
    this.beerBottles.getChildren().forEach((bottle) => {
      const sprite = bottle as Phaser.Physics.Arcade.Sprite;
      if (sprite.y > this.cameras.main.height + 50) {
        sprite.destroy();
      }
    });

    this.panties.getChildren().forEach((panties) => {
      const sprite = panties as Phaser.Physics.Arcade.Sprite;
      if (sprite.y > this.cameras.main.height + 50) {
        sprite.destroy();
      }
    });

    if (this.cursors.left.isDown) {
      this.player.setVelocityX(-200);
    } else if (this.cursors.right.isDown) {
      this.player.setVelocityX(200);
    } else if (!this.input.pointer1.isDown) {
      this.player.setVelocityX(0);
    }
  }
}