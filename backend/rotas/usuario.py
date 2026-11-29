from flask import Blueprint, jsonify, request

from servicos.usuario import UsuarioDatabase


usuario_blueprint = Blueprint("usuario", __name__)
 

@usuario_blueprint.route("/usuario/maiorAtraso", methods=["GET"])
def get_maior_atraso():

    cpf = request.args.get("cpf","")
    
    return jsonify(UsuarioDatabase().get_maiorAtraso(cpf))

@usuario_blueprint.route("/usuario/contarAtrasos", methods=["GET"])
def get_contar_atrasos():

    cpf = request.args.get("cpf","")
    
    return jsonify(UsuarioDatabase().get_countAtrasos(cpf))

@usuario_blueprint.route("/usuario/atrasos", methods=["GET"])
def get_maiorAtraso():

    cpf = request.args.get("cpf","")
    bibNo = request.args.get("bibNo", type=int)
    
    return jsonify(UsuarioDatabase().get_maiorAtraso(cpf, bibNo))