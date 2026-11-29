import InlineCode from "@/components/InlineCode";
import { useOpenConfirmDialog } from "@/hooks/dialogs";
import type { ConfirmResourceActionMessage } from "@/global";
import type { ReactNode } from "react";

const CONFIRM_COOLDOWN_SECS = 5;

type PlayersOnlineConfirmData = {
    playerCount: number;
    serverName: string;
    actionLabel: string; //eg. "Stop"
    subject: string; //eg. "server", used in the title
    target: ReactNode; //eg. "the server"
    confirmLabel: string;
    onConfirm: () => void;
};


/**
 * Opens the "players online" attention confirm dialog (red player count, server name, 5s cooldown).
 * Used when `server.confirmDangerousActions` is enabled and there are players online.
 */
export const useOpenPlayersOnlineConfirm = () => {
    const openConfirmDialog = useOpenConfirmDialog();

    return ({ playerCount, serverName, actionLabel, subject, target, confirmLabel, onConfirm }: PlayersOnlineConfirmData) => {
        const count = Number(playerCount) || 0;
        const playersLabel = `${count} ${count === 1 ? 'player' : 'players'}`;

        openConfirmDialog({
            title: `${actionLabel} ${subject} with players online?`,
            message: (<>
                There {count === 1 ? 'is' : 'are'} currently{' '}
                <strong className="text-destructive-inline">{playersLabel}</strong>{' '}
                online on <strong>{serverName || 'this server'}</strong>. <br />
                <br />
                You are about to <strong>{actionLabel.toLowerCase()}</strong> {target}.
                Doing this while players are online may cause errors, desyncs or lost data for them. <br />
                <br />
                <strong className="text-warning-inline">Make sure you are on the correct server!</strong>
            </>),
            actionLabel: confirmLabel,
            confirmBtnVariant: 'destructive',
            confirmCooldownSecs: CONFIRM_COOLDOWN_SECS,
            onConfirm,
        });
    };
};


/**
 * Handles the `confirmResourceAction` message sent by the legacy Resources page iframe,
 * which is sent when there are players online and the confirmation config is enabled.
 * Shows the confirm dialog and replies to the iframe if the action was confirmed.
 */
export const useResourceActionConfirm = () => {
    const openPlayersOnlineConfirm = useOpenPlayersOnlineConfirm();

    return (e: MessageEvent<ConfirmResourceActionMessage>) => {
        if (e.origin !== window.location.origin || !e.source) return;
        const source = e.source as Window;
        const { requestId, playerCount, serverName, resource, actionLabel } = e.data;

        openPlayersOnlineConfirm({
            playerCount,
            serverName,
            actionLabel,
            subject: 'resource',
            target: <>the resource <InlineCode>{resource}</InlineCode></>,
            confirmLabel: `${actionLabel} Resource`,
            onConfirm: () => {
                source.postMessage({ type: 'resourceActionConfirmed', requestId }, window.location.origin);
            },
        });
    };
};
