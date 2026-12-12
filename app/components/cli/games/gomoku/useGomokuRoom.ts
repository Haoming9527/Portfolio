import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import type { DataConnection, Peer } from "peerjs";
import { emptyMatch, packet, receive, type Match } from "./gomoku";

export type Mode = "local" | "host" | "client";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function roomId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(10)), n => alphabet[n % 32]).join("");
}

export function useGomokuRoom(
  mode: Mode,
  code: string,
  setGame: Dispatch<SetStateAction<Match>>,
  leave: (error?: string) => void,
) {
  const [id, setId] = useState("");
  const [ready, setReady] = useState(mode === "local");
  const channel = useRef<DataConnection | null>(null);

  useEffect(() => {
    if (mode === "local") return;
    let active = true;
    let peer: Peer | undefined;
    const client = mode === "client";
    const timeout = window.setTimeout(() => fail("The connection timed out. Please try again."), 25000);

    function fail(message: string) {
      if (!active) return;
      active = false;
      leave(message);
    }

    function attach(connection: DataConnection) {
      channel.current = connection;
      const disconnected = () => fail("Your opponent disconnected. Start a new room to play again.");
      connection.on("close", disconnected);
      connection.on("error", disconnected);
      connection.on("data", data => {
        if (!active || !data || typeof data !== "object" || !("type" in data)) return;
        if (client && data.type === "room-full") {
          fail("That room already has two players. Try a different room.");
        } else if (client && data.type === "init") {
          window.clearTimeout(timeout);
          setReady(true);
        } else {
          setGame(game => receive(game, client ? 1 : 2, data));
        }
      });
      if (!client) {
        const start = async () => {
          await connection.send(packet(emptyMatch()));
          if (active) setReady(true);
        };
        if (connection.open) void start().catch(disconnected);
        else connection.once("open", () => void start().catch(disconnected));
      }
    }

    async function connect() {
      const PeerJS = (await import("peerjs")).default;
      if (!active) return;
      const instance = client ? new PeerJS() : new PeerJS(roomId());
      peer = instance;
      instance.on("open", peerId => {
        if (!active) return;
        if (client) {
          if (!channel.current) attach(instance.connect(code, { reliable: true }));
        } else {
          window.clearTimeout(timeout);
          setId(peerId);
        }
      });
      instance.on("connection", connection => {
        if (!active || client) return connection.close();
        if (!channel.current) return attach(connection);
        const reject = async () => {
          await connection.send({ type: "room-full" });
          window.setTimeout(() => connection.close(), 500);
        };
        if (connection.open) void reject().catch(() => connection.close());
        else connection.once("open", () => void reject().catch(() => connection.close()));
      });
      instance.on("error", error => {
        if (channel.current?.open && error.type === "network") return;
        if (error.type === "peer-unavailable") fail("Room not found. Check the code with your host.");
        else fail("Couldn’t open the room. Check your connection and try again.");
      });
      instance.on("disconnected", () => {
        if (!channel.current?.open) fail("The room disconnected. Please try again.");
      });
      instance.on("close", () => fail("The room closed. Please try again."));
    }

    void connect().catch(() => fail("Couldn’t start online play. Please try again."));
    const destroy = () => {
      active = false;
      window.clearTimeout(timeout);
      channel.current = null;
      peer?.destroy();
    };
    window.addEventListener("beforeunload", destroy);
    return () => {
      window.removeEventListener("beforeunload", destroy);
      destroy();
    };
  }, [mode, code, leave, setGame]);

  async function send(game: Match) {
    const connection = channel.current;
    if (!connection) return;
    try {
      await connection.send(game.moves.length ? packet(game) : { type: "reset" });
    } catch {
      if (channel.current === connection) leave("The move couldn’t be sent. Please reconnect.");
    }
  }

  return { id, ready, send };
}
