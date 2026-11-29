'use client';

import { useState } from 'react';
import { Layers, Sparkles, SquareArrowOutUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';

export function OverlayDemos() {
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { toast } = useToast();

  return (
    <div className="flex flex-wrap gap-2.5">
      <Button variant="secondary" onClick={() => setModalOpen(true)}>
        <SquareArrowOutUpRight className="h-4 w-4" />
        Open modal
      </Button>
      <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
        <Layers className="h-4 w-4" />
        Open drawer
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast({
            title: 'Prompt saved',
            description: 'This toast is provided by the app shell.',
            variant: 'success',
          })
        }
      >
        <Sparkles className="h-4 w-4" />
        Show toast
      </Button>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Modal example"
        description="Focus is trapped while open, Escape closes it, and focus returns to the trigger."
      >
        <p className="text-text-secondary text-sm leading-relaxed">
          The modal primitive uses a shared focus-trap hook. It is intentionally
          small: no animation library, no portal abstraction, and no external
          state manager.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => setModalOpen(false)}>Confirm</Button>
        </div>
      </Modal>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Drawer example"
        description="A side panel for contextual detail or filters."
        widthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-text-secondary text-sm leading-relaxed">
            Drawers share the same focus and dismissal behavior as modals. Use
            them for inspection flows where the underlying page should remain
            visible.
          </p>
          <div className="rounded-card border-border-subtle bg-app/60 border p-4">
            <p className="text-text-primary text-xs font-medium">
              Accessibility checklist
            </p>
            <ul className="text-text-secondary mt-2 space-y-1.5 text-xs">
              <li>Visible heading and description</li>
              <li>Escape closes the panel</li>
              <li>Focus returns to the trigger</li>
              <li>Background scroll remains under the page&apos;s control</li>
            </ul>
          </div>
          <Button onClick={() => setDrawerOpen(false)}>Close drawer</Button>
        </div>
      </Drawer>
    </div>
  );
}
