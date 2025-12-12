import ArrowBack from "@/components/user/general/arrowBack/arrowBack";
import NavBar from "@/components/user/general/navBar/navBar";
import SideBar from "@/components/user/general/sideBar/sideBar";
import styles from "@/styles/user/bulletinDetails.module.scss";
import { useData } from "@/dataProvider";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { formatDate, isAuthUser } from "@/utils/functions";

export default function BulletinDetails() {
  const router = useRouter();
  const { bulletinData } = useData();

  useEffect(() => {
    if (isAuthUser()) {
      //Está autenticado
      if (bulletinData == null) {
        router.push("/user/bulletin");
      }
    } else {
      router.push("/login");
    }
  }, [bulletinData, router]);

  return (
    <>
      <ArrowBack title="" />
      <NavBar />
      <SideBar />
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
