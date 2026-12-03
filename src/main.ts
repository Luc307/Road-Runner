import Phaser from "phaser";
import "./style.css";

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "stage",
  backgroundColor: "#151924",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 960,
    height: 540,
  },
  scene: {
    create(this: Phaser.Scene) {
      this.add
        .text(480, 270, "Preview ready", {
          color: "#f6f7fa",
          fontFamily: "system-ui, sans-serif",
          fontSize: "30px",
        })
        .setOrigin(0.5);

      const canvas = this.sys.game.canvas;
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", "Development preview ready");
    },
  },
});