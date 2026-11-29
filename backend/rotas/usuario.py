from flask import Blueprint, jsonify, request

from servicos.usuario import UsuarioDatabase


usuario_blueprint = Blueprint("usuario", __name__)
 

@usuario_blueprint.route("/usuario/maiorAtraso", methods=["GET"])
def get_maiorAtraso():

    usuario = request.args.get("usuario","")
    bib = request.args.get("bib","")
    
    return jsonify(UsuarioDatabase().get_maiorAtraso(usuario, bib))