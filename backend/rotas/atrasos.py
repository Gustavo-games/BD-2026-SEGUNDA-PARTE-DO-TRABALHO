from flask import Blueprint, jsonify, request

from servicos.atrasos import AtrasosDatabase


atrasos_blueprint = Blueprint("atrasos", __name__)

@atrasos_blueprint.route("/atrasos/maioresAtrasos", methods=["GET"])
def get_atraso():
    quant = request.args.get("quant", "")
    # editora = request.args.get("editora", "")
    # livro = request.args.get("livro", "")
    return jsonify(AtrasosDatabase().get_maioresAtrasos(int(quant))), 200

@atrasos_blueprint.route("/atrasos/atrasos", methods=["GET"])
def get_atrasoss():
    return jsonify(AtrasosDatabase().get_atrasos()), 200


@atrasos_blueprint.route("/atrasos/usuariosMaisAtraso", methods=["GET"])
def get_usuariosComMaisAtraso():

    quant = request.args.get("quant","")

    return jsonify(AtrasosDatabase().get_usuariosComMaisAtraso(int(quant))), 200