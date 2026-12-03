import Phaser from "phaser";
import "./style.css";

new Phaser.Game({
  parent: "stage",
  backgroundColor: "#151924",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 960,
    height: 540,
  },
});
