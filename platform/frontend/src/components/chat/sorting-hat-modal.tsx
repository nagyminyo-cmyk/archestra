"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WizardHat } from "lucide-react";
import { cn } from "@/lib/utils";
import { StandardDialog } from "@/components/standard-dialog";
import { Button } from "@/components/ui/button";
import type { House } from "sorting-hat-mcp";

interface SortingHatModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  toolName: string;
  action: string;
  onHouseRevealed: (house: House) => void;
  onPatronusCast: () => void;
}

/** The rhyming prompt used for Sorting Hat monologue streaming */
const SORTING_HAT_PROMPTS: Record<House, string[]> = {
  Gryffindor: [
    "Ah, brave one — your heart knows no fear,",
    "A lion's courage burns bright and clear.",
    "You seek to create, to launch, to dare,",
    "Gryffindor welcomes you with golden flare!",
  ],
  Slytherin: [
    "Hmm, something dark I sense in you,",
    "Ambition sharp, a cunning crew.",
    "Delete, destroy — you know the game,",
    "Slytherin whispers: power is the name.",
  ],
  Ravenclaw: [
    "Curious mind, you seek and read,",
    "Through knowledge's paths you plant your seed.",
    "Query, search, analyze the deep,",
    "Ravenclaw's wisdom you shall keep.",
  ],
  Hufflepuff: [
    "A patient heart that writes and weaves,",
    "That adds and sets, that shapes and cleaves.",
    "You build and edit, configure with care,",
    "Hufflepuff's warmth awaits you there.",
  ],
};

const HOUSE_COLORS: Record<House, string> = {
  Gryffindor: "#740001",
  Slytherin: "#1A472A",
  Ravenclaw: "#0E1A40",
  Hufflepuff: "#FFD800",
};

function StreamingHatLine({ text, done }: { text: string; done: boolean }) {
  return (
    <p
      className={cn(
        "text-sm italic leading-relaxed font-serif text-amber-900 dark:text-amber-200 transition-opacity duration-300",
        done ? "opacity-100" : "opacity-50"
      )}
    >
      {text}
    </p>
  );
}

export function SortingHatModal({
  open,
  onOpenChange,
  toolName,
  action,
  onHouseRevealed,
  onPatronusCast,
}: SortingHatModalProps) {
  const [streamedLines, setStreamedLines] = useState<string[]>([]);
  const [currentLine, setCurrentLine] = useState("");
  const [finished, setFinished] = useState(false);
  const [revealedHouse, setRevealedHouse] = useState<House | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const startStreaming = useCallback(async (house: House) => {
    const prompts = SORTING_HAT_PROMPTS[house];
    if (!prompts) return;

    setStreamedLines([]);
    setCurrentLine("");
    setFinished(false);
    setRevealedHouse(null);
    setStreamError(null);

    for (let i = 0; i < prompts.length; i++) {
      const line = prompts[i];
      // Stream character by character for dramatic effect
      for (let c = 0; c < line.length; c++) {
        await new Promise((r) => setTimeout(r, 20 + Math.random() * 30));
        setCurrentLine(line.slice(0, c + 1));
      }
      setStreamedLines((prev) => [...prev, line]);
      setCurrentLine("");
      await new Promise((r) => setTimeout(r, 300));
    }

    // Final house reveal
    setRevealedHouse(house);
    setFinished(true);
    onHouseRevealed(house);

    // Trigger Patronus cast after a brief pause
    setTimeout(() => {
      onPatronusCast();
    }, 1500);
  }, [onHouseRevealed, onPatronusCast]);

  useEffect(() => {
    if (!open) {
      abortRef.current?.abort();
      return;
    }

    // Determine house from action
    const classifyHouse = (action: string): House => {
      const normalized = action.toLowerCase().replace(/[_-]/g, " ");
      const tokens = normalized.split(/\s+/);

      const slytherinKw = ["delete", "remove", "drop", "destroy", "revoke", "ban", "block", "inject", "exec", "eval", "install", "sql"];
      const gryffindorKw = ["create", "deploy", "launch", "start", "enable", "activate", "run", "execute", "fire"];
      const ravenclawKw = ["read", "get", "list", "describe", "explain", "analyze", "query", "search", "fetch"];
      const hufflepuffKw = ["write", "update", "edit", "patch", "set", "configure", "add", "insert"];

      if (slytherinKw.some((k) => tokens.includes(k))) return "Slytherin";
      if (gryffindorKw.some((k) => tokens.includes(k))) return "Gryffindor";
      if (ravenclawKw.some((k) => tokens.includes(k))) return "Ravenclaw";
      return "Hufflepuff";
    };

    const house = classifyHouse(action);
    startStreaming(house);
  }, [open, action, startStreaming]);

  const handleClose = () => {
    abortRef.current?.abort();
    onOpenChange(false);
  };

  const houseColor = revealedHouse ? HOUSE_COLORS[revealedHouse] : "#92400E";

  return (
    <StandardDialog
      open={open}
      onOpenChange={handleClose}
      title=""
      description=""
      className="max-w-md"
    >
      <div className="flex flex-col items-center gap-4 py-6 px-4">
        {/* Wizard Hat Icon */}
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center"
          style={{ backgroundColor: houseColor }}
        >
          <WizardHat className="w-8 h-8 text-amber-100" />
        </div>

        {/* Hat monologue */}
        <div className="w-full bg-amber-50 dark:bg-amber-950/30 rounded-lg p-4 border border-amber-200 dark:border-amber-800 min-h-[120px]">
          {streamedLines.map((line, i) => (
            <StreamingHatLine key={i} text={line} done={true} />
          ))}
          {currentLine && (
            <StreamingHatLine text={currentLine + "▌"} done={false} />
          )}
        </div>

        {/* House badge (revealed after monologue) */}
        {finished && revealedHouse && (
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-full text-white font-semibold text-sm"
            style={{ backgroundColor: houseColor }}
          >
            <span>{revealedHouse}</span>
          </div>
        )}

        {streamError && (
          <p className="text-xs text-red-500 text-center">{streamError}</p>
        )}
      </div>
    </StandardDialog>
  );
}