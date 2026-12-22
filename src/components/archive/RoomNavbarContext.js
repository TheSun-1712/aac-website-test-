import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from "react";

const RoomNavbarContext = createContext({
  controls: null,
  actionsRef: { current: {} },
  setControls: () => {},
});

/**
 * Provides contextual room filters & view controls from active full-viewport 3D pages
 * (/News, /Research, /Achievements) directly into GarcyNavbar with zero wrapper bloat.
 */
export function RoomNavbarProvider({ children }) {
  const [controls, setControls] = useState(null);
  const actionsRef = useRef({});
  const value = useMemo(() => ({ controls, actionsRef, setControls }), [controls]);

  return (
    <RoomNavbarContext.Provider value={value}>
      {children}
    </RoomNavbarContext.Provider>
  );
}

export function useRoomNavbarControls() {
  return useContext(RoomNavbarContext);
}

/**
 * Registers serializable room controls + fresh action callbacks for the active page.
 * Uses structural comparison on data to prevent infinite render loops.
 */
export function useRegisterRoomControls(config, actions) {
  const { actionsRef, setControls } = useRoomNavbarControls();
  actionsRef.current = actions || {};

  const configRef = useRef(config);
  configRef.current = config;
  const serialized = config ? JSON.stringify(config) : "";
  const prevSerializedRef = useRef("");

  useEffect(() => {
    if (!serialized) {
      if (prevSerializedRef.current !== "") {
        prevSerializedRef.current = "";
        setControls(null);
      }
      return;
    }
    if (serialized !== prevSerializedRef.current) {
      prevSerializedRef.current = serialized;
      setControls(configRef.current);
    }
  }, [serialized, setControls]);

  const clear = useCallback(() => {
    prevSerializedRef.current = "";
    setControls(null);
  }, [setControls]);

  useEffect(() => {
    return () => {
      clear();
    };
  }, [clear]);
}
