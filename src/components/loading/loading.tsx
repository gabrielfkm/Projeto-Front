import { useEffect } from "react";
import styles from "./loading.module.scss";

export default function Loading() {
  useEffect(() => {
    const loadingElement = document.getElementById("infra-loading");

    if (!loadingElement) return;

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (
          mutation.type === "attributes" &&
          mutation.attributeName === "style"
        ) {
          if (loadingElement.style.display === "block") {
            document.body.style.overflow = "hidden";
          } else {
            document.body.style.overflow = "initial";
          }
        }
      });
    });

    observer.observe(loadingElement, {
      attributes: true,
      attributeFilter: ["style"],
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div id="infra-loading" style={{ display: "none" }}>
      <div className={styles.container}>
        <div className={styles.loadingWave}>
          <div className={styles.loadingBar}></div>
          <div className={styles.loadingBar}></div>
          <div className={styles.loadingBar}></div>
          <div className={styles.loadingBar}></div>
        </div>
      </div>
    </div>
  );
}
