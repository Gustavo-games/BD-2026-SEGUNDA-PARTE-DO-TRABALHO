from flask import Blueprint, jsonify, request

from servicos.exemplar import ExemplarDatabase


exemplar_blueprint = Blueprint("livro", __name__)


@exemplar_blueprint.route("/exemplares", methods=["GET"])
def get_exemplares():
    titulo = request.args.get("titulo", "")
    bibNo = request.args.get("bibNo", type=int)

    return jsonify(ExemplarDatabase().get_exemplares(titulo, bibNo)), 200

@exemplar_blueprint.route("/exemplares/ativos", methods=["GET"])
def get_ativos():
    titulo = request.args.get("titulo", "")

    return jsonify(ExemplarDatabase().get_ativos(titulo)), 200

@exemplar_blueprint.route("/exemplares/IDs", methods=["GET"])
def get_ids_exemplares():
    isbn = request.args.get("isbn", "")
    bibNo = request.args.get("bibNo", type=int)

    return jsonify(ExemplarDatabase().get_IDexemplares(isbn, bibNo)), 200
