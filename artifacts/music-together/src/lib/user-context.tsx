import { createContext, useContext, ReactNode } from "react";
import { useUser, useClerk } from "@clerk/react";

type ClerkUser = ReturnType<typeof useUser>["user"];

interface AppUserContext {
  user: ClerkUser;
  isLoaded: boolean;
  signOut: () => void;
  clerkEnabled: boolean;
}

const UserCtx = createContext<AppUserContext>({
  user: null,
  isLoaded: true,
  signOut: () => {},
  clerkEnabled: false,
});

export function useAppUser() {
  return useContext(UserCtx);
}

export function ClerkUserAdapter({ children }: { children: ReactNode }) {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  return (
    <UserCtx.Provider value={{ user, isLoaded, signOut, clerkEnabled: true }}>
      {children}
    </UserCtx.Provider>
  );
}

export function GuestUserAdapter({ children }: { children: ReactNode }) {
  return (
    <UserCtx.Provider
      value={{
        user: null,
        isLoaded: true,
        signOut: () => {},
        clerkEnabled: false,
      }}
    >
      {children}
    </UserCtx.Provider>
  );
}
