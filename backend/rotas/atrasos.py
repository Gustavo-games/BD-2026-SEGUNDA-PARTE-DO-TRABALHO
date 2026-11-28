from flask import Blueprint, jsonify, request

from backend.servicos.atrasos import EmprestimoDatabase


emprestimo_blueprint = Blueprint("emprestimo", __name__)

@emprestimo_blueprint.route("/emprestimo/maioresAtrasos", methods=["GET"])
def get_atraso():
    quant = request.args.get("quant", "")
    # editora = request.args.get("editora", "")
    # livro = request.args.get("livro", "")
    return jsonify(EmprestimoDatabase().get_maioresAtrasos(int(quant))), 200

@emprestimo_blueprint.route("/emprestimo/atrasos", methods=["GET"])
def get_emprestimos():
    return jsonify(EmprestimoDatabase().get_atrasos()), 200


@emprestimo_blueprint.route("/emprestimo/usuariosMaisAtraso", methods=["GET"])
def get_usuariosComMaisAtraso():

    quant = request.args.get("quant","")

    return jsonify(EmprestimoDatabase().get_usuariosComMaisAtraso(int(quant))), 200