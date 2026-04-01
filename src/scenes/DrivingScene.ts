import Phaser from 'phaser';

export class DrivingScene extends Phaser.Scene {
  private bus!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private road!: Phaser.GameObjects.TileSprite;
  private hazards!: Phaser.Physics.Arcade.Group;
  private collectibles!: Phaser.Physics.Arcade.Group;
  private score: number = 0;
  private scoreText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'DrivingScene' });
  }

  preload() {
    // Create simple colored rectangles for now - will replace with actual sprites later
    this.load.image('bus', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='); // 1x1 pixel placeholder
    this.load.image('road', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='); // 1x1 pixel placeholder
    this.load.image('hazard', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='); // 1x1 pixel placeholder
    this.load.image('coin', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='); // 1x1 pixel placeholder
  }

  create() {
    // Create scrolling road background
    this.road = this.add.tileSprite(0, this.cameras.main.height / 2, this.cameras.main.width, this.cameras.main.height, 'road');
    this.road.setTint(0x333333); // Dark gray road

    // Create bus
    this.bus = this.physics.add.sprite(this.cameras.main.width / 2, this.cameras.main.height - 100, 'bus');
    this.bus.setTint(0xff0000); // Red bus placeholder
    this.bus.setScale(50, 30); // Make it visible
    this.bus.setCollideWorldBounds(true);

    // Create groups for hazards and collectibles
    this.hazards = this.physics.add.group();
    this.collectibles = this.physics.add.group();

    // Score text
    this.scoreText = this.add.text(10, 10, 'Score: 0', { fontSize: '20px', color: '#ffffff' });

    // Collisions
    this.physics.add.overlap(this.bus, this.hazards, (bus, hazard) => this.hitHazard(bus as Phaser.Physics.Arcade.Sprite, hazard as Phaser.Physics.Arcade.Sprite), undefined, this);
    this.physics.add.overlap(this.bus, this.collectibles, (bus, item) => this.collectItem(bus as Phaser.Physics.Arcade.Sprite, item as Phaser.Physics.Arcade.Sprite), undefined, this);

    // Input
    this.cursors = this.input.keyboard!.createCursorKeys();

    // Add touch controls for mobile
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.x < this.cameras.main.width / 2) {
        // Left side of screen
        this.bus.setVelocityX(-200);
      } else {
        // Right side of screen
        this.bus.setVelocityX(200);
      }
    });

    this.input.on('pointerup', () => {
      this.bus.setVelocityX(0);
    });

    // Spawn hazards and collectibles
    this.time.addEvent({ delay: 1000, callback: this.spawnHazard, callbackScope: this, loop: true });
    this.time.addEvent({ delay: 1500, callback: this.spawnCollectible, callbackScope: this, loop: true });

    // Transition to gig after some time (for demo)
    this.time.addEvent({ delay: 10000, callback: () => this.scene.start('GigScene'), callbackScope: this });
  }

  spawnHazard() {
    const hazard = this.hazards.create(Math.random() * this.cameras.main.width, -50, 'hazard');
    hazard.setTint(0xff0000); // Red hazard
    hazard.setScale(20, 20);
    hazard.setVelocityY(200);
    hazard.body!.allowGravity = false;
  }

  spawnCollectible() {
    const collectible = this.collectibles.create(Math.random() * this.cameras.main.width, -50, 'coin');
    collectible.setTint(0xffff00); // Yellow coin
    collectible.setScale(15, 15);
    collectible.setVelocityY(150);
    collectible.body!.allowGravity = false;
  }

  hitHazard(bus: Phaser.GameObjects.GameObject, hazard: Phaser.GameObjects.GameObject) {
    hazard.destroy();
    this.score -= 10;
    this.scoreText.setText(`Score: ${this.score}`);
    // Flash bus red
    this.bus.setTint(0xff0000);
    this.time.addEvent({ delay: 200, callback: () => this.bus.setTint(0xff0000), callbackScope: this });
  }

  collectItem(bus: Phaser.GameObjects.GameObject, item: Phaser.GameObjects.GameObject) {
    item.destroy();
    this.score += 20;
    this.scoreText.setText(`Score: ${this.score}`);
  }

  update() {
    // Scroll road
    this.road.tilePositionY -= 5;

    // Clean up off-screen objects
    this.hazards.getChildren().forEach((hazard) => {
      const sprite = hazard as Phaser.Physics.Arcade.Sprite;
      if (sprite.y > this.cameras.main.height + 50) {
        sprite.destroy();
      }
    });

    this.collectibles.getChildren().forEach((collectible) => {
      const sprite = collectible as Phaser.Physics.Arcade.Sprite;
      if (sprite.y > this.cameras.main.height + 50) {
        sprite.destroy();
      }
    });

    // Keyboard controls
    if (this.cursors.left.isDown) {
      this.bus.setVelocityX(-200);
    } else if (this.cursors.right.isDown) {
      this.bus.setVelocityX(200);
    } else if (!this.input.pointer1.isDown) {
      this.bus.setVelocityX(0);
    }
  }
}