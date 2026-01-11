import { exec } from "child_process";
import { promisify } from "util";

const execPromise = promisify(exec);

const isHeaderLine = (line) => {
  return line.startsWith("target");
};

const isChainLine = (line) => {
  return line.startsWith("Chain");
};

const parseChainLine = (line) => {
  const tokens = line.split(/\s+/);

  if (tokens.length > 0) {
    const [, chain] = tokens;
    return {
      chain,
    };
  }

  return "UNKNOWN";
};

export function parseIptablesListOutput(output) {
  const lines = output.split("\n");
  const rules = [];

  let headers = [];
  let headerIndex = -1;
  let chain = "";

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    if (isChainLine(line)) {
      chain = parseChainLine(line).chain;
    }

    if (isHeaderLine(line)) {
      headers = line.split(/\s+/);
      headerIndex = i;
      continue;
    }

    if (headerIndex === -1 || i <= headerIndex) continue;

    const parts = line.split(/\s+/);
    if (parts.length >= 5) {
      const [target, protocol, opt, source, destination, ...rest] = parts;
      rules.push({
        chain,
        target,
        protocol,
        opt,
        source,
        destination,
        detail: rest.join(" "),
      });
    }
  }
  return rules;
}

export const listRules = async () => {
  try {
    const { stdout } = await execPromise("iptables --list");
    const rules = parseIptablesListOutput(stdout);
    return { rules, raw: stdout };
  } catch (error) {
    console.error(error);
    return {
      raw: error.stderr,
    };
  }
};

export function buildAddCmd(rule) {
  if (
    !rule ||
    !rule.chain ||
    !rule.target ||
    !rule.protocol ||
    !rule.source ||
    !rule.destination
  ) {
    throw new Error("Missing required rule fields");
  }
  let cmd = `iptables -A ${rule.chain}`;
  cmd += ` -p ${rule.protocol}`;
  cmd += ` -s ${rule.source}`;
  cmd += ` -d ${rule.destination}`;

  if (rule.port && rule.protocol !== "all") {
    cmd += ` --dport ${rule.port}`;
  }
  if (rule.detail && rule.detail.trim()) {
    cmd += ` ${rule.detail.trim()}`;
  }
  cmd += ` -j ${rule.target}`;

  return cmd;
}

/**
 * Adds a new iptables rule.
 * @param {Object} rule - The rule object from client
 * @param {string} rule.chain - Chain (INPUT, FORWARD, OUTPUT)
 * @param {string} rule.target - Target (ACCEPT, DROP, REJECT)
 * @param {string} rule.protocol - Protocol (tcp, udp, icmp, all)
 * @param {string} rule.source - Source IP (e.g. 0.0.0.0/0)
 * @param {string} rule.destination - Destination IP (e.g. 0.0.0.0/0)
 * @param {string} [rule.detail] - Optional detail (e.g. tcp dpt:80)
 */
export const addRule = async (rule) => {
  const cmd = buildAddCmd(rule);
  try {
    const { stdout, stderr } = await execPromise(cmd);
    return { success: true, stdout, stderr };
  } catch (error) {
    return { success: false, error: error.message, stderr: error.stderr };
  }
};
