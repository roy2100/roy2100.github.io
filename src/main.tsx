import { mount } from "underreact";
import "./styles.css";
import { App } from "./App";

const root = document.getElementById("app");
if (root) {
  mount(root, App);
}
