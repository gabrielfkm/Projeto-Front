/* eslint-disable @next/next/no-img-element */
import styles from "@/styles/user/callDetails.module.scss";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import Slide from "@/components/slide/slide";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPaperPlane } from "@fortawesome/free-regular-svg-icons";
import ConfirmModal from "@/components/modals/confirmModal/confirmModal";
import ArrowBack from "@/components/user/general/arrowBack/arrowBack";
import NavBar from "@/components/user/general/navBar/navBar";
import SideBar from "@/components/user/general/sideBar/sideBar";
import {
  decodeToken,
  formatDate,
  formatDateString,
  formatterMessage,
  getLocalStorage,
  isAuthUser,
  normalize,
  startLoading,
  stopLoading,
} from "@/utils/functions";
import {
  addViewed,
  getCallById,
  getCommentsByCallId,
  getImageById,
} from "../../utils/requesters/user/requester";
import Alert from "@/components/alert/alert";
import { AlertType, Icomment, IcallDetailsType } from "@/utils/interfaces";
import { createComment, getFloorById } from "@/utils/requesters/requester";

export default function CallDetails() {
  const router = useRouter();
  const modalRef = useRef(null);

  const [data, setData] = useState<IcallDetailsType>();
  const [images, setImages] = useState<string[]>([]);
  const [comments, setComments] = useState<Icomment[]>([]);

  const [blockAndFloor, setBlockAndFloor] = useState<string>("");

  useEffect(() => {
    if (isAuthUser()) {
      const callId = getLocalStorage("infr-call-selected");
      if (callId != null) {
        getData(Number(callId));
      } else {
        router.push("/user");
      }
    } else {
      router.push("/login");
    }
  }, [router]);

  const getData = async (id: number) => {
    startLoading();
    await getCallById(id, true).then(async (res) => {
      if (res.success) {
        setData(res.response);
        const listImages: string[] = [];

        //carregando imagens
        for (let i = 0; i < res.response.imagesID.length; i++) {
          await getImageById(res.response.imagesID[i], true).then((responseImage) => {
            if (responseImage.success) {
              listImages.push(`http://localhost:8080${responseImage.response.path}`);
            } else {
              setAlertError(true);
              setErrorMessage(res.message);
            }
          });
        }
        setImages(listImages);

        //carregando comentários
        await getCommentsByCallId(res.response.callId, true).then(
          (responseComment) => {
            if (responseComment.success) {
              setComments(responseComment.response);
            } else {
              setAlertError(true);
              setErrorMessage(res.message);
            }
          }
        );

        //carregando bloco e andar
        await getFloorById(res.response.floor.id, true).then((responseFloor) => {
          if (responseFloor.success) {
            setBlockAndFloor(
              `${responseFloor.response.building.name} ${responseFloor.response.name}`
            );
          } else {
            setAlertError(true);
            setErrorMessage(res.message);
          }
        });

        stopLoading();
      } else {
        stopLoading();
        setAlertError(true);
        setErrorMessage(res.message);
      }
    });
  };

  const [message, setMessage] = useState("");
  const [isModalOpenMessage, setIsModalOpenMessage] = useState(false);
  const [alertError, setAlertError] = useState(false);
  const [alertErrorMessage, setErrorMessage] = useState("Algo deu errado!");

  const handleClickOutside = (event: MouseEvent) => {
    if (modalRef.current && !(modalRef.current as any).contains(event.target)) {
      setIsModalOpenMessage(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (data?.callId) {
      addViewed(data?.callId, true).then((response) => {
        if (!response.success) {
          setAlertError(true);
          setErrorMessage(response.message);
        }
      });
    }
  }, [data]);

  const sendMessage = () => {
    if (message != "" && formatterMessage(message)) {
      setIsModalOpenMessage(true);
    }
  };

  const confirmSendMessage = () => {
    if (data?.callId) {
      setIsModalOpenMessage(false);
      createComment(data?.callId, message).then((response) => {
        if (response.success) {
          setAlertError(false);
          setMessage("");
          setComments([...comments, response.response]);
        } else {
          setAlertError(true);
          setErrorMessage("Erro ao enviar mensagem!");
        }
      });
    }
  };

  return (
    <>
      <ConfirmModal
        isModalOpen={isModalOpenMessage}
        icon={faPaperPlane}
        title={"Tem certeza que deseja enviar?"}
        colorTheme="green"
        titleButton="Sim"
        onClick={confirmSendMessage}
        onCancel={() => {
          setIsModalOpenMessage(false);
        }}
      />
      <Alert
        isShow={alertError}
        text={alertErrorMessage}
        type={AlertType.error}
        onClose={() => {
          setAlertError(false);
        }}
      />
      <ArrowBack title="Chamada" />
      <NavBar />
      <SideBar />
      {data != undefined && data != null && (
        <div ref={modalRef} className={styles.callDatails}>
          <div className={styles.data}>
            <h6 className={styles.title}>{data.title}</h6>
            <p className={styles.description}>{data.description}</p>
            <p className={styles.address}>{blockAndFloor}</p>
            <p className={styles.date}>
              Postado em {formatDate(data.dateTime)}
            </p>
          </div>
          <div className={styles.slideAndMessages}>
            {images.length > 0 && <Slide images={images} />}
            <div className={styles.callCommentContainer}>
              <div className={styles.messages}>
                {comments.length > 0 &&
                  comments.map((comment, index) => {
                    const isUser: boolean =
                      comment.userId ==
                      decodeToken(getLocalStorage("infr_token") ?? "")?.id;
                    const userName = decodeToken(
                      getLocalStorage("infr_token") ?? ""
                    )?.name;

                    return (
                      <div className={styles.callComment} key={index}>
                        <div className={styles.callUserComment}>
                          {isUser ? (
                            <div className={styles.userNotHasImageComment}>
                              {normalize(userName?.split(" ")[0][0] ?? "") +
                                normalize(userName?.split(" ")[1][0] ?? "")}
                            </div>
                          ) : (
                            <div className={styles.userNotHasImageComment}>
                              CI
                            </div>
                          )}
                          <div>
                            <h6>
                              {isUser
                                ? userName
                                : "Coordenadoria de infraestrutura"}
                            </h6>
                            <p>{formatDateString(comment.dateTime)}</p>
                          </div>
                        </div>
                        <p>{comment.message}</p>
                      </div>
                    );
                  })}

                {comments.length == 0 && (
                  <div className={styles.notHasComment}>
                    <p>Nenhum comentário ainda!</p>
                  </div>
                )}
              </div>
              <div className={styles.inputContainer}>
                <input
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                  }}
                  maxLength={255}
                  placeholder="Adicionar comentário ao reporte"
                />
                <FontAwesomeIcon onClick={sendMessage} icon={faPaperPlane} />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
