import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Camera } from "lucide-react";
import { Html5QrcodeScanner } from "html5-qrcode";

export default function ScanQR() {
  const [scanning, setScanning] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (scanning) {
      const scanner = new Html5QrcodeScanner(
        "qr-reader",
        { 
          fps: 10, 
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0
        },
        false
      );

      scanner.render(
        (decodedText) => {
          // Assume QR code contains table number or tab ID
          // Format: "table:5" or "tab:123"
          scanner.clear();
          
          if (decodedText.startsWith("table:")) {
            const tableNumber = decodedText.replace("table:", "");
            // Create new tab for this table
            createTab(tableNumber);
          } else if (decodedText.startsWith("tab:")) {
            const tabId = decodedText.replace("tab:", "");
            navigate(`/tabs/${tabId}`);
          } else {
            alert("QR Code inválido");
            setScanning(false);
          }
        },
        () => {
          // Silently handle scan errors
        }
      );

      return () => {
        scanner.clear();
      };
    }
  }, [scanning]);

  const createTab = async (tableNumber: string) => {
    try {
      const response = await fetch("/api/tabs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ table_number: tableNumber }),
      });
      const tab = await response.json();
      navigate(`/tabs/${tab.id}`);
    } catch (error) {
      console.error("Error creating tab:", error);
      alert("Erro ao criar comanda");
      setScanning(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="flex items-center gap-4 mb-8">
          <Link
            to="/"
            className="p-2 hover:bg-white/50 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-orange-700" />
          </Link>
          <h1 className="text-3xl font-bold text-orange-900">Escanear QR Code</h1>
        </div>

        {!scanning ? (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="bg-gradient-to-br from-orange-500 to-amber-500 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <Camera className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Pronto para escanear
            </h2>
            <p className="text-gray-600 mb-8">
              Posicione o QR code da mesa na frente da câmera para criar ou
              acessar a comanda
            </p>
            <button
              onClick={() => setScanning(true)}
              className="bg-gradient-to-r from-orange-500 to-amber-500 text-white px-8 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
            >
              Iniciar Scanner
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div id="qr-reader" className="w-full"></div>
            <button
              onClick={() => setScanning(false)}
              className="w-full mt-6 bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
            >
              Cancelar
            </button>
          </div>
        )}

        <div className="mt-8 bg-orange-100 border-2 border-orange-300 rounded-xl p-6">
          <h3 className="font-bold text-orange-900 mb-2">Como funciona?</h3>
          <ul className="space-y-2 text-orange-800 text-sm">
            <li>• Escaneie o QR code da mesa</li>
            <li>• Uma nova comanda será criada automaticamente</li>
            <li>• Ou você será direcionado para uma comanda existente</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
