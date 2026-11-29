from flask import Blueprint, jsonify, request

from servicos.biblioteca import BibliotecaDatabase


biblioteca_blueprint = Blueprint("biblioteca", __name__)


@biblioteca_blueprint.route("/biblioteca/registrarTransferencia", methods=["POST"])
def post_registrar_transferencia():
    dados = request.get_json(force=True, silent=True) or {}

    cod_emp = dados.get("cod_emp")
    id_exemplar = dados.get("id_exemplar")
    origem = dados.get("BibOrigem")
    destino = dados.get("BibDestino")
    expec_fim = dados.get("expec_fim")
    
    return jsonify(BibliotecaDatabase().post_registrarTransferência(cod_emp, id_exemplar, origem, destino, expec_fim)), 200

@biblioteca_blueprint.route("/biblioteca/transferencia", methods=["GET"])
def get_transferencias():
    bibNo = request.args.get("bibNo", type=int)
    
    return jsonify(BibliotecaDatabase().get_transferencias(bibNo)), 200

@biblioteca_blueprint.route("/bibliotecas", methods=["GET"])
def get_bibliotecas():
    return jsonify(BibliotecaDatabase().get_bibliotecas()), 200

@biblioteca_blueprint.route("/bibliotecas/livros", methods=["GET"])
def get_livros():
    return jsonify(BibliotecaDatabase().get_livros()), 200
