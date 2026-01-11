import { readFileSync } from "node:fs";
import path from "node:path";
import { parseIptablesListOutput, buildAddCmd } from "../../lib/iptables.js";

describe('iptables tests', () => {
  describe("parseIptablesListOutput tests", () => {
  let mockOutput;

  beforeAll(() => {
    mockOutput = readFileSync(
      path.join(import.meta.dirname, "mocks", "list-rules-output.txt"),
      "utf8",
    );
  });

  it("should correctly parse rules text output", () => {
    const rules = parseIptablesListOutput(mockOutput);

    const dropRule = rules[0];

    const expectedDropRule = {
      target: "DROP",
      protocol: "tcp",
      chain: "INPUT",
      opt: "--",
      source: "anywhere",
      destination: "anywhere",
      detail: "tcp dpt:3300",
    };

    expect(dropRule).toEqual(expectedDropRule);
  });
});

describe('buildAddCmd test', () => {
  it('should build a basic add rule command', () => {
    const rule = {
      chain: 'INPUT',
      target: 'ACCEPT',
      protocol: 'tcp',
      source: '0.0.0.0/0',
      destination: '192.168.1.1',
    };
    expect(buildAddCmd(rule)).toBe(
      'iptables -A INPUT -p tcp -s 0.0.0.0/0 -d 192.168.1.1 -j ACCEPT'
    );
  });

  it('should include port if specified', () => {
    const rule = {
      chain: 'INPUT',
      target: 'DROP',
      protocol: 'udp',
      source: '10.0.0.1',
      destination: '10.0.0.2',
      port: 53,
    };
    expect(buildAddCmd(rule)).toBe(
      'iptables -A INPUT -p udp -s 10.0.0.1 -d 10.0.0.2 --dport 53 -j DROP'
    );
  });

  it('should not include port if protocol is all', () => {
    const rule = {
      chain: 'FORWARD',
      target: 'REJECT',
      protocol: 'all',
      source: '1.2.3.4',
      destination: '5.6.7.8',
      port: 1234,
    };
    expect(buildAddCmd(rule)).toBe(
      'iptables -A FORWARD -p all -s 1.2.3.4 -d 5.6.7.8 -j REJECT'
    );
  });

  it('should include detail if specified', () => {
    const rule = {
      chain: 'OUTPUT',
      target: 'ACCEPT',
      protocol: 'tcp',
      source: '0.0.0.0/0',
      destination: '8.8.8.8',
      detail: '--state NEW',
    };
    expect(buildAddCmd(rule)).toBe(
      'iptables -A OUTPUT -p tcp -s 0.0.0.0/0 -d 8.8.8.8 --state NEW -j ACCEPT'
    );
  });
});


});