import Button from "@/components/buttons/button/button";
import ArrowBack from "@/components/general/arrowBack/arrowBack";
import NabBar from "@/components/general/navBar/navBar";
import SideBar from "@/components/general/sideBar/sideBar";
import styles from "@/styles/admin/editBulletin.module.scss";
import { faPaperPlane } from "@fortawesome/free-solid-svg-icons";
import Head from "next/head";
import { useEffect, useRef, useState } from "react";
import Alert from "@/components/alert/alert";
import { useData } from "@/dataProvider";
import { useRouter } from "next/router";
import ConfirmModal from "@/components/modals/confirmModal/confirmModal";
import { AlertType } from "@/utils/interfaces";
import { isAuthAdmin } from "@/utils/functions";
import { editBulletin } from "../../utils/requesters/admin/requester";

export default function EditBulletin() {
  const modalRef = useRef(null);
  const router = useRouter();

  const { bulletinEdit } = useData();

  const [title, setTitle] = useState(`${bulletinEdit?.title}`);
  const [description, setDescription] = useState(
    `${bulletinEdit?.description}`
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [alertError, setAlertError] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState(false);
  const [alertMessage, setAlertMessage] = useState("Algo deu errado!");

  useEffect(() => {
    if (isAuthAdmin()) {
      //Está autenticado
    } else {
      router.push("/login");
    }
  }, [router]);

  useEffect(() => {
    if (bulletinEdit == null) {
      router.push("/admin/bulletin");
    }
  }, [bulletinEdit, router]);

  const handleClickOutside = (event: MouseEvent) => {
    if (modalRef.current && !(modalRef.current as any).contains(event.target)) {
      setIsModalOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  const sendBulletin = () => {
    if (title != "" && description != "") {
      setIsModalOpen(true);
    }
  };

  const confirmSendBulletin = () => {
    if (bulletinEdit?.id) {
      editBulletin(
        title,
        description,
        bulletinEdit?.id
      ).then((response) => {
        if (response.success) {
          setAlertMessage(response.message);
          setAlertSuccess(true);

          setTimeout(() => {
            router.push("/admin/bulletin");
          }, 1500);
        } else {
          setAlertMessage(response.message);
          setAlertError(true);
        }
        setIsModalOpen(false);
      });
    }
  };

  return (
    <>
      <Head>
        <title>Infra Reporte - Editar Boletim</title>
      </Head>
      <div>
        <ConfirmModal
          isModalOpen={isModalOpen}
          icon={faPaperPlane}
          title="Tem certeza que deseja enviar?"
          colorTheme="green"
          titleButton="Sim"
          onClick={confirmSendBulletin}
          onCancel={() => {
            setIsModalOpen(false);
          }}
        />
        <Alert
          isShow={alertSuccess}
          text={alertMessage}
          type={AlertType.success}
          onClose={() => {
            setAlertSuccess(false);
          }}
        />
        <Alert
          isShow={alertError}
          text={alertMessage}
          type={AlertType.error}
          onClose={() => {
            setAlertError(false);
          }}
        />
        <ArrowBack
          title=""
          actions={
            <div className={styles.addBulletinButtons2}>
              <Button text="Atualizar" onClick={() => {}} />
            </div>
          }
        />
        <NabBar isMobileVisible={false} />
        <SideBar originPage="bulletin" />
        <div ref={modalRef} className={styles.addBulletinContainer}>
          <div className={styles.addBulletinForm}>
            <input
              value={title}
              placeholder="Título"
              onChange={(e) => {
                setTitle(e.target.value);
              }}
            />
            <textarea
              value={description}
              placeholder="Descrição"
              onChange={(e) => {
                setDescription(e.target.value);
              }}
            ></textarea>
          </div>
          <div className={styles.addBulletinButtons}>
            <Button text="Atualizar" onClick={sendBulletin} />
          </div>
        </div>
      </div>
    </>
  );
}
