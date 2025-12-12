import ArrowBack from "@/components/general/arrowBack/arrowBack";
import NavBar from "@/components/general/navBar/navBar";
import SideBar from "@/components/general/sideBar/sideBar";
import { useData } from "@/dataProvider";
import styles from "@/styles/admin/bulletinDetails.module.scss";
import { formatDate, isAuthAdmin } from "@/utils/functions";
import { useRouter } from "next/router";
import { useEffect } from "react";

export default function BulletinDetails() {
  const router = useRouter();
  const { bulletinData } = useData();

  useEffect(() => {
    if (isAuthAdmin()) {
      //Está autenticado
      if (bulletinData == null) {
        router.push("/admin/bulletin");
      }
    } else {
      router.push("/login");
    }
  }, [bulletinData, router]);
  
  return (
    <>
      <ArrowBack title="" />
      <NavBar isMobileVisible={false} />
      <SideBar originPage="bulletin" />
      {bulletinData && (
        <div className={styles.bulletinDetails}>
          <div className={styles.bulletinUser}>
            <div className={styles.bulletinUserElipses}>CI</div>
            <div className={styles.bulletinUserData}>
              <h6>Coordenadoria de infraestrutura</h6>
              <p>Postado em {formatDate(bulletinData.date)}</p>
            </div>
          </div>
          <div className={styles.bulletinData}>
            <h2>{bulletinData.title}</h2>
            <p>{bulletinData.description}</p>
          </div>
        </div>
      )}
    </>
  );
}
