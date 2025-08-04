"use client";

import {useState, useTransition} from "react";
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from "@/components/ui/card";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {Label} from "@/components/ui/label";
import {Loader, X} from "lucide-react";
import {
    Dialog, DialogClose,
    DialogContent,
    DialogDescription, DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";

export default function Home() {
    const [text, setText] = useState<string>('');
    const [qrCode, setQrCode] = useState<string>('');
    const [isPending, startTransition] = useTransition();
    const [isPendingDownload, startTransitionDownload] = useTransition();

    /** Faz a requisição para obter o QRCODE */
    const generateQrCode = () => {
        startTransition(() => {
            if (!text.trim()) return;
            const url = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(text)}`
            setQrCode(url);
        });
    }

    /** Função para limpar as variáveis */
    const clearText = () => {
        setText('');
        setQrCode('');
    }

    /** Função de Download */
    const downloadQrCode = () => {
        if (!qrCode) return;
        startTransitionDownload(async () => {
            try {
                const response = await fetch(qrCode);
                const blob = await response.blob();
                const url = URL.createObjectURL(blob);

                const link = document.createElement('a');
                link.href = url;
                link.download = `qrcode-${Date.now()}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                // Libera a URL do objeto da memória
                URL.revokeObjectURL(url);
            } catch (error) {
                console.error("Erro ao baixar o QR Code:", error);
                alert("Falha ao baixar a imagem. Tente novamente.");
            }
        });
    };

    return (
        <div className={"flex justify-center items-center h-screen"}>
            <Card className={"w-md"}>
                <CardHeader className={"text-center"}>
                    <CardTitle className={"text-2xl"}>App Gerador de QRCode</CardTitle>
                    <CardDescription className={"text-xs"}>
                        Gerando um QRCode de forma rápida e fácil.
                    </CardDescription>
                </CardHeader>
                <CardContent className={"flex flex-col gap-4"}>
                    <Label>QRCode:</Label>
                    <div className={"flex relative"}>
                        <Input
                            type="text"
                            placeholder="Digite algo por exemplo: https://youtube.com"
                            value={text}
                            onChange={e => setText(e.target.value)} disabled={isPending}
                        />
                        {text && (
                            <Button type={"button"} variant={"ghost"} className={"absolute right-0"}
                                    onClick={clearText}>
                                <X/>
                            </Button>
                        )}
                    </div>
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant={"default"} onClick={generateQrCode} disabled={isPending}>
                                Gerar QR Code {isPending && <Loader className={"animate-spin"}/>}
                            </Button>
                        </DialogTrigger>
                        <DialogContent className={"w-md"}>
                            <DialogHeader>
                                <DialogTitle>QRCode</DialogTitle>
                                <DialogDescription>
                                    Informação do QRCode: <strong className={"text-primary w-40 truncate"}>{text}</strong>
                                </DialogDescription>
                            </DialogHeader>
                            <div className={"flex flex-col gap-4 justify-center items-center"}>
                                {qrCode ? (
                                    <>
                                        <img src={qrCode} alt={"QRCode"}/>
                                        <Button
                                            variant={"default"}
                                            className={"w-full"}
                                            onClick={downloadQrCode}
                                        >
                                            Baixar QR Code {isPendingDownload && <Loader className={"animate-spin"}/>}
                                        </Button>
                                    </>
                                ) : (
                                    <span className={"text-2xl text-center"}>
                                        Gerando QRCode <Loader className={"animate-spin"}/>
                                    </span>
                                )
                                }
                            </div>
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button variant="outline" onClick={clearText}>Sair</Button>
                                </DialogClose>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </CardContent>
                <CardFooter className={"flex items-center justify-center"}>
                    <span className={"text-xs text-gray-600"}>&copy; 2025 Tentando Codar</span>
                </CardFooter>
            </Card>
        </div>
    );
}