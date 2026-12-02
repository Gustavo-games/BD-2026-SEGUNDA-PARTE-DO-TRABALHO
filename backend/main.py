from flask import Flask, jsonify
from flask_cors import CORS
from rotas.exemplar import exemplar_blueprint
from rotas.atrasos import atrasos_blueprint
from rotas.giro import giro_blueprint
from rotas.filaEspera import filaEspera_blueprint
from rotas.usuario import usuario_blueprint 
from rotas.recomendacoes import recomendacoes_blueprint 
from rotas.biblioteca import biblioteca_blueprint
from servicos.database.conector import close_connection_pool

app = Flask(__name__)

CORS(app, origins="*")


@app.route("/", methods=["GET"])
def get_autor():
    return jsonify("It's alive"), 200


app.register_blueprint(exemplar_blueprint)
app.register_blueprint(atrasos_blueprint)
app.register_blueprint(giro_blueprint)
app.register_blueprint(filaEspera_blueprint)
app.register_blueprint(usuario_blueprint)
app.register_blueprint(recomendacoes_blueprint)
app.register_blueprint(biblioteca_blueprint)

try:
    app.run("0.0.0.0", port=8000, debug=False)
finally:
    close_connection_pool()
