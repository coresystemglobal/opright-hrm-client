"use client";

import { createContext, useContext } from "react";

export type ClientSession = {
  userId: string;
  role: string;
  email: string;
  employeeId: string | null;
  firstName: string;
  lastName: string;
  jobTitle: string | null;
  avatarUrl: string | null;
};

const SessionContext = createContext<ClientSession | null>(null);

export function SessionProvider({ session, children }: { session: ClientSession; children: React.ReactNode }) {
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession must be used inside the app shell");
  return session;
}

export const isHr = (role: string) => ["ADMIN", "HR_MANAGER", "HR_OFFICER"].includes(role);
export const isManager = (role: string) => isHr(role) || role === "MANAGER" || role === "HIRING_MANAGER";
