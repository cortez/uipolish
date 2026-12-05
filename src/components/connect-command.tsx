"use client";

import { useState } from "react";
import { Select } from "@base-ui/react/select";
import { Icon } from "@registry/icons/icons";
import { TextMorph } from "@registry/text-morph/text-morph";
import { InstallCommand } from "@/components/install-command";
import { CLIENT_SETUPS } from "@/lib/setup";
import styles from "./connect-command.module.css";

const LABELS: Record<string, string> = {
  "claude-code": "Claude Code",
  cursor: "Cursor",
  antigravity: "Antigravity",
  codex: "Codex",
  other: "MCP URL",
};

function labelOf(id: string) {
  return LABELS[id] ?? CLIENT_SETUPS.find((s) => s.id === id)?.label ?? id;
}

/** One command box: a compact agent switcher, the setup line, and Copy. */
export function ConnectCommand() {
  const [id, setId] = useState(CLIENT_SETUPS[0].id);
  const setup = CLIENT_SETUPS.find((item) => item.id === id) ?? CLIENT_SETUPS[0];
  const label = labelOf(setup.id);

  return (
    <InstallCommand
      command={setup.command}
      label={`${label} setup`}
      leading={<AgentSelect value={setup.id} onValueChange={setId} />}
    />
  );
}

function AgentSelect({ value, onValueChange }: { value: string; onValueChange: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const current = labelOf(value);

  return (
    <Select.Root
      value={value}
      onValueChange={(next) => {
        if (typeof next === "string" && next !== value) onValueChange(next);
      }}
      open={open}
      onOpenChange={setOpen}
      modal={false}
    >
      <Select.Trigger className={styles.trigger} aria-label={`Coding agent: ${current}`}>
        <TextMorph>{current}</TextMorph>
        <Icon className={styles.chevron} name={open ? "chevron-up" : "chevron-down"} />
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner
          className={styles.positioner}
          side="bottom"
          align="start"
          alignOffset={0}
          sideOffset={8}
          collisionPadding={8}
          alignItemWithTrigger={false}
        >
          <Select.Popup className={styles.menu} aria-label="Coding agent">
            {CLIENT_SETUPS.map((item) => (
              <Select.Item key={item.id} value={item.id} label={labelOf(item.id)} className={styles.option}>
                <Select.ItemText className={styles.name}>{labelOf(item.id)}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
