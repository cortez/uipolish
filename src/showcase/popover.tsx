"use client";

import { useState } from "react";
import { Button } from "@registry/button/button";
import { Popover } from "@registry/popover/popover";
import { TextField } from "@registry/text-field/text-field";
import styles from "./showcase.module.css";

export default function Showcase() {
  const [deposit, setDeposit] = useState("25");
  const [draft, setDraft] = useState(deposit);

  return (
    <Popover
      label="Edit deposit"
      onOpenChange={(open) => open && setDraft(deposit)}
      trigger={<Button variant="secondary">Deposit: ${deposit || "0"}</Button>}
    >
      {({ close }) => (
        <div className={styles.stack}>
          <TextField
            label="Deposit per guest ($)"
            value={draft}
            onValueChange={setDraft}
            inputMode="numeric"
          />
          <div className={styles.row}>
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setDeposit(draft.replace(/[^0-9.]/g, "") || "0");
                close();
              }}
            >
              Save
            </Button>
          </div>
        </div>
      )}
    </Popover>
  );
}
