from flask import Blueprint, jsonify, request

from servicos.filaEspera import FilaDatabase


filaEspera_blueprint = Blueprint("filaEspera", __name__)

@filaEspera_blueprint.route("/filaEspera/postFilaEspera", methods=["POST"])
def post_fila_espera():
    dados = request.get_json(force=True, silent=True) or {}

    bibNo = dados.get("bibNo")
    isbn = dados.get("isbn")
    cpf = dados.get("cpf")

    return jsonify(FilaDatabase().post_espera(bibNo, isbn, cpf)), 200

@filaEspera_blueprint.route("/filaEspera/maioresFilas", methods=["GET"])
def get_usuarios_com_mais_atraso():

    bibNo = request.args.get("bibNo", type=int)
    limite = request.args.get("limite", type=int)

    return jsonify(FilaDatabase().get_maioresFilas(bibNo, limite)), 200

@filaEspera_blueprint.route("/filaEspera/biblioteca", methods=["GET"])
def get_fila_espera():

    bibNo = request.args.get("bibNo", type=int)

    return jsonify(FilaDatabase().get_filaBiblioteca(bibNo)), 200


