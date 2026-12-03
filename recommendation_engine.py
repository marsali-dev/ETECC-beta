"""
ETECC — Motor de recomendação de planos
Pode rodar como função Lambda, microserviço Flask/FastAPI, ou job batch.
"""
from dataclasses import dataclass
from enum import Enum


class Nuvem(str, Enum):
    BAIXA = "Baixa"
    MEDIA = "Média"
    ALTA = "Alta"


@dataclass
class Diagnostico:
    colaboradores: str   # "1–10" | "11–50" | "51–200" | "200+"
    nuvem: Nuvem
    segmento: str


PLANOS = {
    "ESSENCIA": {
        "nome": "ESSÊNCIA",
        "features": ["Link de internet 1GB", "Wi-Fi gerenciado"],
        "ideal": "Times pequenos (1–10) com uso local predominante",
        "limitacao": "Não recomendado para servidores locais de alto tráfego",
    },
    "INTELIGENTE": {
        "nome": "INTELIGENTE",
        "features": ["Link 1GB", "Wi-Fi gerenciado", "Hotspot", "Suporte Empresarial",
                     "NOC Premium", "Firewall", "Mini nobreak"],
        "ideal": "Empresas híbridas de 11–200 colaboradores",
        "limitacao": "Não recomendado se a operação depende 100% de nuvem crítica",
    },
    "PRO": {
        "nome": "PRO",
        "features": ["Link 1GB", "Wi-Fi gerenciado", "Hotspot", "Suporte Empresarial",
                     "NOC Premium", "Firewall", "Mini nobreak", "Redundância 5GB ou Fibra"],
        "ideal": "Operações 200+ colaboradores, alta dependência de cloud",
        "limitacao": "Sem limitação relevante — inclui redundância total",
    },
}


def recomendar(diag: Diagnostico) -> dict:
    """Regra de decisão: banda mínima por porte + fator de redundância por dependência de nuvem."""
    if diag.nuvem == Nuvem.ALTA or diag.colaboradores == "200+":
        chave = "PRO"
    elif diag.colaboradores == "1–10" and diag.nuvem == Nuvem.BAIXA:
        chave = "ESSENCIA"
    else:
        chave = "INTELIGENTE"

    plano = PLANOS[chave]
    return {
        "plano": plano["nome"],
        "justificativa": (
            f"Baseado em {diag.colaboradores} colaboradores, "
            f"dependência de nuvem {diag.nuvem.value}, segmento {diag.segmento}."
        ),
        "detalhes": plano,
    }


# Exemplo de uso como endpoint (FastAPI):
#
# from fastapi import FastAPI
# app = FastAPI()
#
# @app.post("/api/diagnostico")
# def diagnosticar(payload: dict):
#     diag = Diagnostico(payload["colaboradores"], Nuvem(payload["nuvem"]), payload["segmento"])
#     return recomendar(diag)

if __name__ == "__main__":
    exemplo = Diagnostico(colaboradores="51–200", nuvem=Nuvem.ALTA, segmento="Saúde")
    print(recomendar(exemplo))
