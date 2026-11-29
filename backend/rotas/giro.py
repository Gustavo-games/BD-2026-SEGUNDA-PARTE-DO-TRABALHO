from flask import Blueprint, jsonify, request

from servicos.giro import GiroDatabase


giro_blueprint = Blueprint("giro", __name__)


@giro_blueprint.route("/giro/totalConsultas", methods=["GET"])
def get_consultas():
    return jsonify(GiroDatabase().get_totalConsultas()), 200


@giro_blueprint.route("/giro/totalEmprestimos", methods=["GET"])
def get_emprestimos():
    return jsonify(GiroDatabase().get_totalEmprestimos()), 200

@giro_blueprint.route("/giro/totalExemplares", methods=["GET"])
def get_exemplares():
    return jsonify(GiroDatabase().get_totalExemplares()), 200

@giro_blueprint.route("/giro/tabelaConsultas", methods=["GET"])
def get_tabelaConsultas():
    dados = request.get_json(force=True, silent=True) or {}

    bibliotecaNome = dados.get("bib") 
    livro = dados.get("livro") 
    data_ini = dados.get("data_inicio") 
    data_fim = dados.get("data_fim") 

    return jsonify(GiroDatabase().get_tabelaConsulta(bibliotecaNome, livro, data_ini, data_fim)), 200


@giro_blueprint.route("/giro", methods=["GET"])
def get_giro():
    return jsonify(GiroDatabase().get_giro()), 200