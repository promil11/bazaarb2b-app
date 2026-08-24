import React, { createContext, ReactNode, useContext, useState } from "react";

type VersionUpdateContextType = {
  visible: boolean;
  showBanner: () => void;
  hideBanner: () => void;
};

const VersionUpdateContext = createContext<
  VersionUpdateContextType | undefined
>(undefined);

export const VersionUpdateProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [visible, setVisible] = useState(false);

  const showBanner = () => setVisible(true);
  const hideBanner = () => setVisible(false);

  return (
    <VersionUpdateContext.Provider value={{ visible, showBanner, hideBanner }}>
      {children}
    </VersionUpdateContext.Provider>
  );
};

export const useVersionUpdate = () => {
  const context = useContext(VersionUpdateContext);
  if (!context) {
    throw new Error(
      "useVersionUpdate must be used within a VersionUpdateProvider"
    );
  }
  return context;
};
