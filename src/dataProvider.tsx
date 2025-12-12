import { createContext, useContext, useState, ReactNode } from "react";
import { Ibulletin, IcallType, IeditBulletin, IuserCallType } from "@/utils/interfaces";

interface DataContextProps {
  data: IcallType | null;
  originPage: String | null;
  bulletinData: Ibulletin | null;
  bulletinEdit: IeditBulletin | null;
  setGlobalData: (newData: IcallType | null) => void;
  setGlobalOriginPage: (newOriginPage: String | null) => void;
  setGlobalBulletinData: (newBulletin: Ibulletin | null) => void;
  setGlobalEditBulletin: (newBulletin: IeditBulletin | null) => void;
}

const DataContext = createContext<DataContextProps | undefined>(undefined);

export const DataProvider: React.FunctionComponent<{ children: ReactNode }> = ({
  children,
}) => {
  const [data, setData] = useState<IcallType | null>(null);
  const [bulletinData, setBullletinData] = useState<Ibulletin | null>(null);
  const [originPage, setOriginPage] = useState<String | null>(null);
  const [bulletinEdit, setBulletinEdit] = useState<IeditBulletin | null>(null);

  const setGlobalData = (newData: IcallType | null) => {
    setData(newData);
  };

  const setGlobalOriginPage = (newOriginPage: String | null) => {
    setOriginPage(newOriginPage);
  };

  const setGlobalBulletinData = (newBulletin: Ibulletin | null) => {
    setBullletinData(newBulletin);
  };

  const setGlobalEditBulletin = (newBulletin: IeditBulletin | null) => {
    setBulletinEdit(newBulletin);
  };

  return (
    <DataContext.Provider
      value={{
        data,
        originPage,
        bulletinData,
        bulletinEdit,
        setGlobalData,
        setGlobalOriginPage,
        setGlobalBulletinData,
        setGlobalEditBulletin,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = (): DataContextProps => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
};
