import express from "express";
import { listRules } from "../lib/iptables.js";

const router = express.Router();

router.get("/", async function (req, res, next) {
  const { raw, rules } = await listRules();
  res.render("index", { title: "IpTables UI", raw, rules });
});

export default router;
