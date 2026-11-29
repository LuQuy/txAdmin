import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useCloseConfirmDialog, useConfirmDialogState } from "@/hooks/dialogs";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";
import { buttonVariants } from "./ui/button";
import { useOnClickOutside } from "usehooks-ts";


export default function ConfirmDialog() {
    const modalRef = useRef(null);
    const dialogState = useConfirmDialogState();
    const closeDialog = useCloseConfirmDialog();
    const [cooldownLeft, setCooldownLeft] = useState(0);
    const isCoolingDown = cooldownLeft > 0;

    //Confirm button cooldown countdown
    useEffect(() => {
        if (!dialogState.isOpen || !dialogState.confirmCooldownSecs) {
            setCooldownLeft(0);
            return;
        }
        setCooldownLeft(dialogState.confirmCooldownSecs);
        const interval = setInterval(() => {
            setCooldownLeft((prev) => {
                if (prev <= 1) clearInterval(interval);
                return Math.max(0, prev - 1);
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [dialogState.isOpen, dialogState.confirmCooldownSecs]);

    const handleCancel = () => {
        if (!dialogState.isOpen) return;
        closeDialog();
        if (dialogState.onCancel) {
            dialogState.onCancel();
        }
    }

    const handleConfirm = () => {
        if (!dialogState.isOpen || isCoolingDown) return;
        closeDialog();
        dialogState.onConfirm();
    }

    const handleConfirmKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
        e.preventDefault();
        if (e.key === 'Enter' || e.key === 'NumpadEnter') {
            handleConfirm();
        } else if (e.key === 'Backspace' || e.key === 'Escape') {
            handleCancel();
        }
    }

    const handleOpenClose = (newOpenState: boolean) => {
        if (!newOpenState) {
            handleCancel();
        }
    }

    useOnClickOutside(modalRef, handleCancel);

    return (
        <AlertDialog open={dialogState.isOpen} onOpenChange={handleOpenClose}>
            <AlertDialogContent
                ref={modalRef}
                onOpenAutoFocus={(e) => {
                    e.preventDefault();
                    if (e.target && 'querySelector' in e.target && typeof e.target.querySelector === 'function') {
                        e.target.querySelector('[data-autofocus]')?.focus();
                    }
                }}
            >
                <AlertDialogHeader>
                    <AlertDialogTitle>{dialogState.title}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {dialogState.message}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>
                        {dialogState.cancelLabel ?? 'Cancel'}
                    </AlertDialogCancel>
                    <AlertDialogAction
                        data-autofocus
                        onKeyDown={handleConfirmKeyDown}
                        onClick={(e) => {
                            if (isCoolingDown) return e.preventDefault();
                            handleConfirm();
                        }}
                        disabled={isCoolingDown}
                        className={cn(buttonVariants({ variant: dialogState.confirmBtnVariant ?? 'destructive' }), 'tabular-nums')}
                    >
                        {dialogState.actionLabel ?? 'Continue'}
                        {isCoolingDown && ` (${cooldownLeft})`}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
