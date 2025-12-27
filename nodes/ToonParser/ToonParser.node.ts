import {
    IExecuteFunctions,
    INodeExecutionData,
    INodeType,
    INodeTypeDescription,
} from 'n8n-workflow';
import { decode, encode } from 'toon-format-parser';

export class ToonParser implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'TOON Parser',
        name: 'toonParser',
        icon: 'fa:exchange-alt',
        group: ['transform'],
        version: 1,
        description: 'Parse and Encode TOON format data',
        defaults: {
            name: 'TOON Parser',
        },
        inputs: ['main'],
        outputs: ['main'],
        properties: [
            {
                displayName: 'Operation',
                name: 'operation',
                type: 'options',
                noDataExpression: true,
                options: [
                    {
                        name: 'Decode TOON',
                        value: 'decode',
                        description: 'Convert TOON string to JSON object',
                        action: 'Decode TOON to JSON',
                    },
                    {
                        name: 'Encode TOON',
                        value: 'encode',
                        description: 'Convert JSON object to TOON string',
                        action: 'Encode JSON to TOON',
                    },
                ],
                default: 'decode',
            },
            {
                displayName: 'TOON String',
                name: 'toonString',
                type: 'string',
                displayOptions: {
                    show: {
                        operation: ['decode'],
                    },
                },
                default: '',
                required: true,
                description: 'The TOON format string to decode',
            },
            {
                displayName: 'JSON Object',
                name: 'jsonObject',
                type: 'json',
                displayOptions: {
                    show: {
                        operation: ['encode'],
                    },
                },
                default: '',
                required: true,
                description: 'The JSON object to encode into TOON format',
            },
            {
                displayName: 'Options',
                name: 'options',
                type: 'collection',
                placeholder: 'Add Option',
                default: {},
                options: [
                    {
                        displayName: 'Indent',
                        name: 'indent',
                        type: 'number',
                        default: 2,
                        description: 'Number of spaces for indentation',
                    },
                    {
                        displayName: 'Delimiter',
                        name: 'delimiter',
                        type: 'options',
                        options: [
                            { name: 'Comma (,)', value: ',' },
                            { name: 'Tab (\\t)', value: '\t' },
                            { name: 'Pipe (|)', value: '|' },
                        ],
                        default: ',',
                        description: 'Delimiter for tabular arrays',
                    },
                ],
            },
        ],
    };

    async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
        const items = this.getInputData();
        const returnData: INodeExecutionData[] = [];
        const operation = this.getNodeParameter('operation', 0) as string;

        for (let i = 0; i < items.length; i++) {
            try {
                if (operation === 'decode') {
                    const toonString = this.getNodeParameter('toonString', i) as string;
                    const options = this.getNodeParameter('options', i, {}) as any;

                    const parsed = decode(toonString, options);

                    returnData.push({
                        json: parsed,
                        pairedItem: { item: i },
                    });
                } else {
                    const jsonObject = this.getNodeParameter('jsonObject', i) as any;
                    const options = this.getNodeParameter('options', i, {}) as any;

                    const encoded = encode(jsonObject, options);

                    returnData.push({
                        json: { toon: encoded },
                        pairedItem: { item: i },
                    });
                }
            } catch (error) {
                if (this.continueOnFail()) {
                    returnData.push({
                        json: { error: error.message },
                        pairedItem: { item: i },
                    });
                    continue;
                }
                throw error;
            }
        }

        return [returnData];
    }
}
