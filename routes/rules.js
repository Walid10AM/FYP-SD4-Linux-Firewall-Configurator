import express from "express";
import { addRule } from "../lib/iptables.js";

const router = express.Router();

router.get("/add", async function (req, res, next) {
  res.render("rules/add", { title: "Add Rules" });
});

router.post("/add", async function (req, res, next) {
  try {
    const rule = {
      chain: req.body.chain,
      target: req.body.target,
      protocol: req.body.protocol,
      source: req.body.source,
      destination: req.body.destination,
      port: req.body.port,
      detail: req.body.detail,
    };

    const result = await addRule(rule);

    if (result.success) {
      res.redirect(`/`);
    } else {
      res.render("rules/add", {
        title: "Add Rules",
        success: false,
        message: `Failed to add rule: ${result.error || result.stderr}`,
      });
    }
  } catch (err) {
    res.render("rules/add", {
      title: "Add Rules",
      success: false,
      message: `Error: ${err.message}`,
    });
  }
});

export default router;
