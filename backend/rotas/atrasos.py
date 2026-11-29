from flask import Blueprint, jsonify, request

from servicos.atrasos import AtrasosDatabase


atrasos_blueprint = Blueprint("atrasos", __name__)

@atrasos_blueprint.route("/atrasos/maioresAtrasos", methods=["GET"])
def get_atraso():
    limite = request.args.get("limite", type=int)
    biblioteca = request.args.get("biblioteca", "")
    usuario = request.args.get("usuario", "")
    return jsonify(AtrasosDatabase().get_maioresAtrasos(limite, biblioteca, usuario)), 200

@atrasos_blueprint.route("/atrasos/atrasos", methods=["GET"])
def get_count_atrasos():
    return jsonify(AtrasosDatabase().get_countAtrasos()), 200

@atrasos_blueprint.route("/atrasos/usuariosPendentes", methods=["GET"])
def get_count_usuarios_pendentes():
    return jsonify(AtrasosDatabase().get_usuariosPendentes()), 200

@atrasos_blueprint.route("/atrasos/atrasosPorEmprestimo", methods=["GET"])
def get_atrasos_por_emprestimo():

    bibNo = request.args.get("bibNo", type=int)
    limite = request.args.get("limite", type=int)

    return jsonify(AtrasosDatabase().get_atrasosPorEmprestimo(bibNo, limite)), 200

@atrasos_blueprint.route("/atrasos/atrasosPorUsuario", methods=["GET"])
def get_atrasos_por_usuario():

    bibNo = request.args.get("bibNo", type=int)
    limite = request.args.get("limite", type=int)
    cpf = request.args.get("cpf", "")

    return jsonify(AtrasosDatabase().get_atrasosPorUsuario(limite, bibNo, cpf)), 200



@atrasos_blueprint.route("/atrasos/usuariosMaisAtraso", methods=["GET"])
def get_usuariosComMaisAtraso():

    quant = request.args.get("quant","")

    return jsonify(AtrasosDatabase().get_usuariosComMaisAtraso(int(quant))), 200