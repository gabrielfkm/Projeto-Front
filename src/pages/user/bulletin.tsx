import BulletinItem from "@/components/bulletin/bulletinItem/bulletinItem";
import BottomBar from "@/components/user/general/bottomBar/bottomBar";
import NavBar from "@/components/user/general/navBar/navBar";
import SideBar from "@/components/user/general/sideBar/sideBar";
import { useData } from "@/dataProvider";
import { listBulletins } from "../../utils/requesters/requester";
import styles from "@/styles/user/bulletin.module.scss";
import {
  formatDataBulletins,
  isAuthUser,
} from "@/utils/functions";
import { Ibulletin } from "@/utils/interfaces";
import {
  faCircleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Pagination from "@/components/pagination/pagination";

export default function Bulletin() {
  const router = useRouter();

  const { setGlobalBulletinData } = useData();

  const [page, setPage] = useState(1);
  const [quantityPage, setQuantityPage] = useState(1);

  const [data, setData] = useState<Ibulletin[]>([]);

  useEffect(() => {
    if (isAuthUser()) {
      //Está autenticado
      loadData();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      router.push("/login");
    }
  }, [page]);

  const loadData = async () => {
    await listBulletins(page-1).then((res) => {
      let result = formatDataBulletins(res);
      setData(result);
      setQuantityPage(res.totalPages);
    });
  };

  const onClickBulletin = (bulletin: Ibulletin) => {
    setGlobalBulletinData(bulletin);
    router.push("/user/bulletinDetails");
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
        <NavBar />
        <SideBar />
        <BottomBar />
        <div>
          {data.length > 0 ? (
            <div className={styles.bulletinContainer}>
              <div className={styles.listBulletins}>
                {data.length > 0 ? (
                  data.map((e, index) => {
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
                        noMore={true}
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
            </div>
          )}
        </div>
      </div>
    </>
  );
}
