import { AlertType, IadminCallType, Ifilter, IfilterCall } from "@/utils/interfaces";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface IAlert {
  isShow: boolean;
  text: string;
  type: AlertType;
  onClose: () => void;

  left?: boolean;
}

export default function FilterBar(items: IadminCallType[]) {
  const [selected, setSelected] = useState("Todos");
  const [open, setOpen] = useState(false);


  const categories = ["Todos", "Carro", "Moto"];


  const filtered = items.length != 0 ? items : []

  return (
    <div className="w-full min-h-screen p-10 bg-gray-100 flex flex-col items-center">
      <div className="w-full max-w-sm">
        <div
          onClick={() => setOpen(!open)}
          className="bg-white p-3 rounded-2xl shadow flex items-center justify-between cursor-pointer"
        >
          <span className="font-semibold text-gray-700">{selected}</span>
        </div>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white shadow rounded-2xl mt-2 overflow-hidden"
          >
            {categories.map((c) => (
              <div
                key={c}
                onClick={() => {
                  setSelected(c);
                  setOpen(false);
                }}
                className="p-3 hover:bg-gray-100 cursor-pointer text-gray-700"
              >
                {c}
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};
