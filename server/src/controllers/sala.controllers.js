import salaModel from '../models/sala.model'

const salaCtr = {}

salaCtr.postSala = async (req, res) => {
    const body = req.body;
    try {

        const validacionSala = await salaModel.findOne({
            'nombre': body.nombre,
            'estado': 0
        });

        if (validacionSala) {
            return res.status(400).json({
                status: 400,
                body: { message: 'La sala ya esta registrada' },
                error: false
            });
        }


        const newSala = new salaModel(body);

        const storageSala = await newSala.save();

        if (!storageSala) {
            return res.status(404).json({
                status: 404,
                body: { message: 'No se guardó la sala' },
                error: false
            });
        }

        return res.status(200).json({
            status: 200,
            body: storageSala,
            error: false
        });
    } catch (error) {

        console.log(error)

        return res.status(500).json({
            status: 500,
            body: { message: 'Hay un error en el servidor' },
            error: true
        });
    }
};

salaCtr.getSalas = async (req, res) => {
    try {

        const sala = await salaModel.find({ estado: 0 });

        if (sala.length === 0) {
            res.status(404).json({
                status: 404,
                body: { message: 'No se encontraron salas' },
                error: false
            })
        } else {
            res.status(200).json({
                status: 200,
                body: sala,
                error: false
            })
        }
    } catch (error) {
        res.status(500).json({
            status: 500,
            body: { message: 'Hay un error en el servidor' },
            error: true
        })
    }
}

salaCtr.getSala = async (req, res) => {
    try {

        const { _id } = req.params

        const sala = await salaModel.findById({ _id });

        if (sala.length === 0) {
            res.status(404).json({
                status: 404,
                body: { message: 'No se encontró la sala' },
                error: false
            })
        } else {
            res.status(200).json({
                status: 200,
                body: sala,
                error: false
            })
        }
    } catch (error) {
        res.status(500).json({
            status: 500,
            body: { message: 'Hay un error en el servidor' },
            error: true
        })
    }
}

salaCtr.updateSala = async (req, res) => {
    const body = req.body;

    try {

        const sala = await salaModel.findByIdAndUpdate({ '_id': body._id }, body, { new: true }).exec();

        if (!sala) {
            return res.status(404).json({ status: 404, body: { message: 'No se pudo actualizar la sala' }, error: false });
        }

        return res.status(200).json({ status: 200, body: sala, error: false });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ status: 500, body: { message: 'Hay un error en el servidor' }, error: true });
    }
};

salaCtr.deleteSala = async (req, res) => {

    try {

        const { _id } = req.params

        const result = await salaModel.findByIdAndUpdate({ _id }, { "estado": 2 })

        if (!result) {
            res.status(404).json({
                status: 404,
                body: { message: 'No se pudo eliminar la sala' },
                error: false
            })
        }


        res.status(200).json({
            status: 200,
            body: result,
            error: false
        })


    } catch (error) {

        console.log(error)

        res.status(500).json({
            status: 500,
            body: { message: 'Hay un error en el servidor' },
            error: true
        })

    }

}

export default salaCtr