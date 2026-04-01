import Phaser from 'phaser';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MainMenuScene' });
  }

  create() {
    // Title
    const title = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 3, 'Tour Sim', {
      fontSize: '48px',
      color: '#ffffff'
    });
    title.setOrigin(0.5);

    // Start button
    const startButton = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2, 'Start Tour', {
      fontSize: '24px',
      color: '#00ff00',
      backgroundColor: '#333333',
      padding: { x: 20, y: 10 }
    });
    startButton.setOrigin(0.5);
    startButton.setInteractive();

    startButton.on('pointerdown', () => {
      this.scene.start('DrivingScene');
    });

    // Instructions
    const instructions = this.add.text(this.cameras.main.width / 2, this.cameras.main.height * 2 / 3,
      'Drive the bus to the gig!\nAvoid hazards, collect power-ups.\nThen play the show!\nAvoid bottles, collect panties.', {
      fontSize: '16px',
      color: '#cccccc',
      align: 'center'
    });
    instructions.setOrigin(0.5);
  }
}