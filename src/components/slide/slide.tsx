/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import styles from "./slide.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faChevronRight, faCircle as faCircle2 } from "@fortawesome/free-solid-svg-icons";
import { faCircle } from "@fortawesome/free-regular-svg-icons";

interface Islide {
  images: string[];
}

export default function Slide(props: Islide) {
  const [position, setPosition] = useState(0);
  const length = props.images.length;

  return (
    <div className={styles.slideContainer}>
      <div className={styles.image}>
        <img src={`${props.images[position]}`} alt="Imagem da chamada" />
      </div>
      <div className={styles.sets}>
        {(length > 0 && position > 0) ? (
          <FontAwesomeIcon
            onClick={() => {
              setPosition(position - 1);
            }}
            icon={faChevronLeft}
          />
        ) : <div></div> }
        {(length > 0 && position < length-1) ? (
          <FontAwesomeIcon
            onClick={() => {
              setPosition(position + 1);
            }}
            icon={faChevronRight}
          />
        ) : <div></div> }
      </div>
      <div className={styles.navigation}>
        {
            props.images.map((img, index)=>{
                if(index == position){
                    return <FontAwesomeIcon className={styles.navigationActive} key={index} icon={faCircle2}/>
                }else{
                    return <FontAwesomeIcon onClick={()=>{ setPosition(index) }} key={index} icon={faCircle}/>
                }
            })
        }
      </div>
    </div>
  );
}
