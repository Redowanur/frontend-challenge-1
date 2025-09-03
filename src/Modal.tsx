import type { ReactNode } from "react";

type SimpleModalProps = {
    isOpen: boolean;
    setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
    children: ReactNode
};

export default function Modal({ isOpen, setIsOpen, children }: SimpleModalProps) {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/20 backdrop-blur-xs flex justify-center items-center z-50"
            onClick={() => setIsOpen(false)}
        >
            <div
                className="bg-white p-6 rounded-lg shadow-lg w-80 relative"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={() => setIsOpen(false)}
                    className="absolute top-2 right-2 text-gray-600 hover:text-black"
                >
                    ✖
                </button>
                {children}
            </div>
        </div>
    );
}
