import { useEffect, useState } from "react";
import { Register } from "./components/Register";
import { ClusterSelect } from "./components/ClusterSelect";
import { Dashboard } from "./components/Dashboard";
import { HostPanel } from "./components/HostPanel";
import { SparkleCursor } from "./components/SparkleCursor";

type Step = "register" | "cluster" | "game";
const KEY_ID   = "pe.teamId";
const KEY_STEP = "pe.step";

function readHostParam(): boolean {
  return new URLSearchParams(window.location.search).has("host");
}
function setHostParam(on: boolean) {
  const url = new URL(window.location.href);
  if (on) url.searchParams.set("host", "1");
  else url.searchParams.delete("host");
  window.history.pushState({}, "", url.toString());
}

export default function App() {
  const [host, setHost] = useState<boolean>(readHostParam);
  const [teamId, setTeamId] = useState<string | null>(() => localStorage.getItem(KEY_ID));
  const [step, setStep]     = useState<Step>(() => {
    const tid = localStorage.getItem(KEY_ID);
    const s   = localStorage.getItem(KEY_STEP) as Step | null;
    if (!tid) return "register";
    return s ?? "cluster";
  });

  useEffect(() => {
    const onPop = () => setHost(readHostParam());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (teamId) { localStorage.setItem(KEY_ID, teamId);   }
    else        { localStorage.removeItem(KEY_ID);          }
  }, [teamId]);

  useEffect(() => {
    localStorage.setItem(KEY_STEP, step);
  }, [step]);

  function goHost(on: boolean) { setHostParam(on); setHost(on); }

  function resetSession() {
    setTeamId(null);
    setStep("register");
  }

  let content = null;
  if (host) {
    content = <HostPanel onExit={() => goHost(false)} />;
  } else if (step === "register" || !teamId) {
    content = (
      <Register
        onRegistered={(id) => {
          setTeamId(id);
          setStep("cluster");
        }}
      />
    );
  } else if (step === "cluster") {
    content = (
      <ClusterSelect
        teamId={teamId}
        onPicked={() => setStep("game")}
        onReset={resetSession}
      />
    );
  } else {
    content = (
      <Dashboard
        teamId={teamId}
        onOpenHost={() => goHost(true)}
        onClearSession={resetSession}
      />
    );
  }

  return (
    <>
      <SparkleCursor />
      {content}
    </>
  );
}
