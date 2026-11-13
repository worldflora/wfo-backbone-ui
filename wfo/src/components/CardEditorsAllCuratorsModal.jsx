import React from "react";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import Badge from "react-bootstrap/Badge";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import ListGroup from "react-bootstrap/ListGroup";
import { gql } from "@apollo/client";
import { useLazyQuery } from "@apollo/client/react";
import ListGroupItem from "react-bootstrap/esm/ListGroupItem";


const TAXA_CURATORS_QUERY = gql`
query getTaxaCurators($wfo: String!){
  getNameForWfoId(id: $wfo) {
    id
    taxonPlacement {
      id
      parent{
        id
      }
      taxaWithCurators {
        id
        parent{
            id
        }
        ancestors {
          id
          acceptedName {
            id
            wfo
            fullNameString
            curators{
                id
                orcid
                name
            }
          }
          parent{
            id
          }
        }
        acceptedName {
          id
          wfo
          fullNameString
          curators{
            id
            orcid
            name
          }
        }
      }
    }
  }
}
`;

function CardEditorsAllCuratorsModal(props) {

    const [modalShow, setModalShow] = React.useState(false);
    const [loadTaxaCurators, {data, called, loading}] = useLazyQuery(TAXA_CURATORS_QUERY);


    // we do nothing if this isn't an accepted taxon 
    if(props.name.id != props.name.taxonPlacement.acceptedName.id) return '';
    
    // we do nothing if this is not of a particular rank
    const ranks = ['order', 'family', 'subfamily', 'tribe', 'genus', 'subgenus'];
    if(ranks.find(element => element == props.name.rank.name) === undefined) return '';


    function hide() {
        setModalShow(false);
    }

    function show() {
        setModalShow(true);
        loadTaxaCurators({variables: { wfo: props.name.wfo }});
    }

    const treeList = [];

    if(called && loading){
        treeList.push(<ListGroupItem key="99"><strong>Loading ...</strong></ListGroupItem>);
    }

    if(data){

        // we need to build a tree and also an index
        // of the taxa themselves
       const taxa = []; // these are the ones with editors
       data.getNameForWfoId.taxonPlacement.taxaWithCurators.forEach(taxon => {

            taxa[taxon.id] = taxon; // 

            // make sure we have an entry for each taxon
            // whether or not they have 
            taxon.ancestors.forEach(anc =>{
                taxa[anc.id] = {...anc}; // clone it so we can change it
                taxa[anc.id].children = [];
            });
        });

        // add the children to each taxon
        taxa.forEach(child =>{
            if(child.parent) taxa[child.parent.id].children.push(child);
        });

        // sort the children alphabetically
        taxa.forEach(taxon => {
            if(taxon.children){
                taxon.children.sort((kid1,kid2) => {
                    const nameA = kid1.acceptedName.fullNameString.toUpperCase(); // ignore upper and lowercase
                    const nameB = kid2.acceptedName.fullNameString.toUpperCase(); // ignore upper and lowercase
                    if (nameA < nameB) return -1;
                    if (nameA > nameB)return 1;
                    return 0;
                });
            }
         });
        
        // now we can walk the tree starting with this taxon and build it down

        // if we have any we can push them
        if(taxa.length > 0){
            const this_taxon_id = props.name.taxonPlacement.id;
            pushTaxon(taxa[this_taxon_id], 0);
        }else{
            // no taxa with curators so tell them that
            treeList.push(<ListGroupItem key="99"><strong>- There are no curators defined for this taxon.</strong></ListGroupItem>);
        }

    }

    function pushTaxon(taxon, depth){

        const paddingLeft = depth + "em";

        const curators = [];
        if(taxon.acceptedName.curators){
            taxon.acceptedName.curators.forEach(curator => {
                curators.push(<ListGroupItem>
                    <strong>Curator:</strong> {curator.name}
                </ListGroupItem>);
            });
        }


        // add the taxon itself as a li
        treeList.push(<ListGroupItem
                action
                key={taxon.id}
                onClick={(e) => { e.preventDefault(); window.location.hash = taxon.acceptedName.wfo; }}
                style={{paddingLeft: paddingLeft}}>
                    <strong>-</strong>&nbsp;<span style={{fontWeight: 'normal'}} dangerouslySetInnerHTML={{ __html: taxon.acceptedName.fullNameString }} />
                    <ListGroup variant="flush" style={{ maxHeight: "30em", overflow: "auto" }}>
                            {curators}
                    </ListGroup>
                    
                </ListGroupItem>)

        // add any children
        if(taxon.children){
            taxon.children.forEach(kid => {
                    pushTaxon(kid, depth + 2);
                });       
        }
    
    }

    return (
        <>
            <OverlayTrigger
                key="downstream-curators-text-overlay"
                placement="top"
                overlay={
                    <Tooltip id={`downstream-curators-text-overlay-text`}>
                        Click to show the curatorial team for this taxon and below.
                    </Tooltip>
                }
            >
                <span style={{fontSize: "80%", verticalAlign: "super", cursor: "pointer"}} >{' '}<Badge pill bg="success" onClick={(show)} >ct</Badge></span>
            </OverlayTrigger>
            
            <Modal
                show={modalShow}
                onHide={hide}
                size="lg"
                aria-labelledby="contained-modal-title-vcenter"
                centered
            >
                <Form noValidate={true}>
                    <Modal.Header closeButton>
                        <Modal.Title id="contained-modal-title-vcenter">
                            Curators within <span dangerouslySetInnerHTML={{ __html: props.name.fullNameString }} />
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <ListGroup variant="flush" style={{ maxHeight: "30em", overflow: "auto" }}>
                            {treeList}
                        </ListGroup>
                    </Modal.Body>
                    <Modal.Footer>
                        <Row style={{width: "100%"}}>
                            <Col><div style={{ float: "left" }}>
                               Curators can edit all within their assigned taxa.
                            </div></Col>
                            <Col style={{ textAlign: "right" }}><Button onClick={hide}>Close</Button></Col>
                        </Row>
                    </Modal.Footer>
                </Form>
            </Modal>
        </>
    );
}
export default CardEditorsAllCuratorsModal;