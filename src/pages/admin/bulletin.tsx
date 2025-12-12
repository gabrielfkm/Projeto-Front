import BulletinItem from "@/components/bulletin/bulletinItem/bulletinItem";
import Button from "@/components/buttons/button/button";
import RoundButton from "@/components/buttons/roundButton/roundButton";
import SearchInput from "@/components/forms/searchInput/searchInput";
import BottomBar from "@/components/general/bottomBar/bottomBar";
import NabBar from "@/components/general/navBar/navBar";
import SideBar from "@/components/general/sideBar/sideBar";
import { useData } from "@/dataProvider";
import styles from "@/styles/admin/bulletin.module.scss";
import {
  compareDate,
  formatDataBulletins,
  getUniqueMonthsAndYearsBulletins,
  isAuthAdmin,
} from "@/utils/functions";
import { Ibulletin } from "@/utils/interfaces";
import {
  faAdd,
  faChevronDown,
  faCircleExclamation,
  faSearch,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { listBulletins } from "../../utils/requesters/requester";
import Pagination from "@/components/pagination/pagination";

export default function Bulletion() {
  const router = useRouter();

  const { setGlobalBulletinData } = useData();
  const { setGlobalOriginPage } = useData();

  const [page, setPage] = useState(1);
  const [quantityPage, setQuantityPage] = useState(1);

  const [data, setData] = useState<Ibulletin[]>([]);
  const [dataFiltered, setFilteredItems] = useState<Ibulletin[]>([]);
  const [value, setValueInput] = useState("");

  useEffect(() => {
    if (isAuthAdmin()) {
      //Está autenticado
      loadData();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      router.push("/login");
    }
  }, [page]);

  useEffect(() => {
    setFilteredItems(data.filter(item => item.title.toLowerCase().includes(value.toLowerCase())))
  }, [value])

  const loadData = async () => {
    await listBulletins(page - 1).then((res) => {
      setData(formatDataBulletins(res));
      setFilteredItems(data);
      setQuantityPage(res.totalPages);
    });
  };

  const onClickBulletin = (bulletin: Ibulletin) => {
    setGlobalBulletinData(bulletin);
    setGlobalOriginPage(null);
    router.push("/admin/bulletinDetails");
  };

  const onUpdate = () => {
    loadData();
  };

  return (
    <>
      <Head>
        <title>Infra Reporte - Boletins</title>
      </Head>
      <div>
        <NabBar isMobileVisible={false} />
        <SideBar originPage={null} />
        <BottomBar />
       
        <div>
          
          {data.length > 0 ? (
            <div className={styles.bulletinContainer}>
           <SearchInput 
              placeholder={"Digite o titulo aqui"} 
              onChange={(value) => setValueInput(value)} 
              value={""}
            />
              <div className={styles.listBulletins}>
                
                {dataFiltered.length > 0 ? (
                  dataFiltered.map((e, index) => {
                    return (
                      <BulletinItem
                        id={e.id}
                        onClick={() => {
                          onClickBulletin(e);
                        }}
                        onUpdate={onUpdate}
                        key={index}
                        date={e.date}
                        title={e.title}
                        description={e.description}
                      />
                    );
                  })
                ) : (
                  <div className={styles.filterNoHasResult}>
                    Nada encontrado!
                  </div>
                )}
              </div>
              <Pagination
                isFloatButton={true}
                page={page}
                quantity={quantityPage}
                onChange={(value) => {
                  setPage(value);
                }}
              />
            </div>
          ) : (
            <div className={styles.noHasCall}>
              <FontAwesomeIcon icon={faCircleExclamation} />
              <p>Nenhum boletim no sistema</p>
              <div className={styles.noHasbutton}>
                <Button
                  text="Adicionar"
                  onClick={() => {
                    router.push("/admin/addBulletin");
                  }}
                />
              </div>
            </div>
          )}
        </div>
        {data.length > 0 && (
          <div>
            <RoundButton
              icon={faAdd}
              onClick={() => {
                router.push("/admin/addBulletin");
              }}
            />
          </div>
        )}
      </div>
    </>
  );
}
