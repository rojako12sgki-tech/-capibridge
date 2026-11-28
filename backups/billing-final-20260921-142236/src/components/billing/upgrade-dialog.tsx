"use client";

import Link from "next/link";
import { Modal } from "../ui/modal";
import { Button } from "../ui/button";

interface UpgradeDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function UpgradeDialog({
  isOpen,
  onClose
}: UpgradeDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upgrade plan">
      <p className="text-sm text-slate-300">
        Upgrade to Solo, Pro, or Team to unlock more features.
      </p>

      <div className="mt-4 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>

        <Link href="/pricing" onClick={onClose}>
          <Button>View plans</Button>
        </Link>
      </div>
    </Modal>
  );
}
