from flask import Blueprint, jsonify, request

from backend.servicos.exemplar import ExemplarDatabase


exemplar_blueprint = Blueprint("livro", __name__)


@exemplar_blueprint.route("/exemplares", methods=["GET"])
def get_exemplares():
    rg = request.args.get("rg", "")
    editora = request.args.get("editora", "")
    livro = request.args.get("livro", "")
    return jsonify(ExemplarDatabase().get_exemplares(rg, editora, livro)), 200
